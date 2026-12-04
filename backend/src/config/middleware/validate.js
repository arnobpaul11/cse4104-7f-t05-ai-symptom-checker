const AppError = require('../utils/AppError');

// validate({ body: schema, query: schema, params: schema }) - replaces req.* with parsed (trimmed, typed) values.
module.exports = (schemas) => (req, _res, next) => {
  try {
    for (const key of ['params', 'query', 'body']) {
      if (schemas[key]) {
        const result = schemas[key].safeParse(req[key] ?? {});
        if (!result.success) {
          const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
          const first = details[0];
          throw new AppError(400, 'VALIDATION_ERROR', first ? first.message : 'Invalid input', details);
        }
        Object.defineProperty(req, key, { value: result.data, writable: true, configurable: true, enumerable: true });
      }
    }
    next();
  } catch (err) {
    next(err);
  }
};
