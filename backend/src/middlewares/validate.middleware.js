import { apiError } from "../utils/apiError.js";

const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
        }));
        return next(new apiError(400, errors[0].message, errors));
    }

    req.body = result.data;
    next();
};

export { validate };
