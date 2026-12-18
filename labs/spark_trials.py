"""Run with spark-submit labs/spark_trials.py in a disposable Spark environment."""
from time import perf_counter


def run(spark):
    from pyspark.sql import functions as F, Window
    spark.conf.set('spark.sql.shuffle.partitions', '16')
    n=100000
    df=spark.range(n,numPartitions=8).selectExpr("id","IF(id < 90000,0,id % 100) as k","100L as cents")
    dim=spark.range(100).selectExpr("id as k","id % 2 as region")
    def grouped(x):
        return x.groupBy("k").agg(F.sum("cents").alias("total"))
    def trial(name,x,expected=n*100):
        # Force the result column to be evaluated. Inspect plans alongside timing.
        q=x.agg(F.sum('total'))
        t=perf_counter()
        value=q.first()[0]
        print(name,round(perf_counter()-t,4),value)
        assert value==expected
        q.explain('formatted')
    trial('01 baseline',grouped(df))
    trial('02 project early',grouped(df.select('k','cents')))
    trial('03 predicate',grouped(df.where('id < 50000')),5000000)
    trial('04 repartition by key',grouped(df.repartition(32,'k')))
    trial('05 coalesce input',grouped(df.coalesce(2)))
    for i,aqe in enumerate(['false','true'],6):
        spark.conf.set('spark.sql.adaptive.enabled',aqe)
        trial(f'{i:02} adaptive {aqe}',grouped(df))
    # Group by the joined attribute so that it participates in the query.
    for i,other in enumerate([dim.hint('merge'),F.broadcast(dim)],8):
        joined=df.join(other,'k').groupBy('region').agg(F.sum('cents').alias('total'))
        trial(f'{i:02} join',joined)
    salted=df.withColumn('salt',F.col('id')%8).groupBy('k','salt').agg(F.sum('cents').alias('cents'))
    trial('10 two stage aggregation',grouped(salted))
    w=Window.partitionBy('k').orderBy('id')
    row_sum=90100*90101//2 + 99*5050
    trial('11 window',df.select(F.row_number().over(w).alias('total')),row_sum)
    trial('12 count identity',df.groupBy('k').count().selectExpr('(count*(count+1)) DIV 2 as total'),row_sum)
    grouped_df=grouped(df).cache()
    try:
        trial('13 populate cache',grouped_df)
        trial('14 reuse cache',grouped_df)
    finally:
        grouped_df.unpersist()
    df.createOrReplaceTempView('payments_fixture')
    trial('15 SQL equivalent',spark.sql('SELECT k, SUM(cents) AS total FROM payments_fixture GROUP BY k'))


if __name__=='__main__':
    from pyspark.sql import SparkSession
    session=SparkSession.builder.appName('Synthetic Spark trials').getOrCreate()
    try:
        run(session.newSession())
    finally:
        session.stop()
