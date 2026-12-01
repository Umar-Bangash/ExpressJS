export const createUserValidationSchema = {
    username: {
        isLength: {
            options: {
                min: 5,
                max: 32
            },
            errorMessage: "Username must be at least 5 characters with max of 32 characters"
        },
        notEmpty: {
            errorMessage: "username must not be empty"
        },
        isString: {
            errorMessage: "username must be a String"
        }
    },
    displayName: {
        notEmpty: true,
    },
    password: {
        notEmpty: {
            errorMessage: "password must not be empty"
        },
        isString: {
            errorMessage: "password must be a String"
        }
    }
};