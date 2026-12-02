const asyncHandler = (requetsHandler) => {
  return (req, res, next) => {
    Promise.resolve(requetsHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
