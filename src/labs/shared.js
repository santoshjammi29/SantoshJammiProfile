export function number(label, value, min, max, step = 1) {
  return { label, value, min, max, step };
}

export function choice(label, options, value = Object.keys(options)[0]) {
  return { label, options, value };
}

export function define(id, title, description, methodology, fields, example, run, reference) {
  return { id, title, description, methodology, fields, example, run, reference };
}

export function labValues(lab, input) {
  return Object.fromEntries(Object.entries(lab.fields).map(([key, field]) => {
    const value = input[key];
    if (field.options) {
      if (!Object.hasOwn(field.options, value)) throw new Error('Choose a valid ' + field.label.toLowerCase() + '.');
      return [key, value];
    }
    const parsed = typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN;
    const steps = (parsed - field.min) / field.step;
    if (!Number.isFinite(parsed) || parsed < field.min || parsed > field.max || Math.abs(steps - Math.round(steps)) > 0.000001) {
      throw new Error(field.label + ' must be between ' + field.min + ' and ' + field.max + ' in increments of ' + field.step + '.');
    }
    return [key, parsed];
  }));
}

export function evaluate(lab, input, fixtures) {
  return lab.run(labValues(lab, input), fixtures);
}

export function defaults(lab) {
  return Object.fromEntries(Object.entries(lab.fields).map(([key, field]) => [key, field.value]));
}

export function rounded(value, places = 2) {
  return Number(value.toFixed(places));
}

export function report(summary, headings, rows) {
  return { summary, headings, rows };
}

export const yesNo = (label, value = 'yes') => choice(label, { yes: 'Yes', no: 'No' }, value);
