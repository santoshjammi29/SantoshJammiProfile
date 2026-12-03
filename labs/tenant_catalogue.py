"""A local policy and registration model for self-service data products."""
from dataclasses import dataclass
from hashlib import sha256
import re


@dataclass(frozen=True)
class Request:
    tenant: str
    product: str
    schema_version: int
    storage_gib: int
    freshness_minutes: int


@dataclass(frozen=True)
class Product:
    request: Request
    resource_group: str
    state_key: str


class Catalogue:
    def __init__(self, tenant_quotas):
        self._quotas = dict(tenant_quotas)
        self._products = {}

    def register(self, actor_tenant, request):
        if request.tenant != actor_tenant or actor_tenant not in self._quotas:
            raise PermissionError("Tenant is not authorized")
        if not all(re.fullmatch(r"[a-z][a-z0-9-]{0,30}", value) for value in (request.tenant, request.product)):
            raise ValueError("Tenant and product must use stable lowercase IDs")
        for label, value, limit in [("schema version", request.schema_version, 1000),
                                    ("storage GiB", request.storage_gib, 100000),
                                    ("freshness minutes", request.freshness_minutes, 1440)]:
            if type(value) is not int or not 1 <= value <= limit:
                raise ValueError(f"Invalid {label}")
        key = (request.tenant, request.product)
        previous = self._products.get(key)
        if previous and previous.request == request:
            return previous
        if previous and request.schema_version <= previous.request.schema_version:
            raise ValueError("Changes require a higher contract version")
        committed = sum(record.request.storage_gib for record in self.list_products(actor_tenant)
                        if record.request.product != request.product)
        if committed + request.storage_gib > self._quotas[actor_tenant]:
            raise ValueError("Tenant storage quota exceeded")
        namespace = sha256(f"{request.tenant}/{request.product}".encode()).hexdigest()[:12]
        product = Product(request, f"rg-{request.tenant}-{namespace}", f"{request.tenant}/{request.product}.tfstate")
        self._products[key] = product
        return product

    def list_products(self, actor_tenant):
        if actor_tenant not in self._quotas:
            raise PermissionError("Tenant is not authorized")
        return tuple(record for (tenant, _), record in self._products.items() if tenant == actor_tenant)


if __name__ == "__main__":
    portfolio = Catalogue({"retail": 100, "finance": 50})
    print(portfolio.register("retail", Request("retail", "daily-sales", 1, 30, 60)))
    print(portfolio.register("finance", Request("finance", "daily-sales", 1, 20, 45)))
