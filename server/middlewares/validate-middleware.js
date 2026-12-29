const validate = (schema) => async (req, res, next) => {
    try {
      const parseBody = await schema.parseAsync(req.body);
      req.body = parseBody;
      return next();
    } catch (error) {
      return next(error);
    }
  };
  
  module.exports = validate;
  