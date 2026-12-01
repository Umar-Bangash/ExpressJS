import { Router } from "express";
import { query, validationResult, checkSchema , matchedData } from "express-validator";
import { mockUsers } from "../utils/constants.mjs";
import { createUserValidationSchema } from "../utils/validationSchema.mjs";
import { resolveIndexByUserId } from "../utils/middlewares.mjs";
import { User } from "../mongoose/schemas/user.mjs";
import { hashPassword } from '../utils/helpers.mjs';

const router = Router();

router.get("/api/users/",
    query('filter').isString().notEmpty()
        .withMessage('Must not bet empty').isLength({ min: 3, max: 10 })
        .withMessage('Must be at least 3-10 characters'), (req, res) => {
            const result = validationResult(req);
            console.log(result);
            const { query: { filter, value }, } = req;
            // when filter and value are undfined 
            if (!filter && !value) return res.send(mockUsers);
            if (filter && value) return res.send(mockUsers.filter((user) => user[filter].includes(value)));
            return res.send(mockUsers);
        }
);

router.get("/api/users/:id", resolveIndexByUserId, (req, res) => {
    const { findUserIndex } = req;
    const findUser = mockUsers[findUserIndex];
    if (!findUser) return res.sendStatus(400);
    return res.send(findUser);
})

// router.post("/api/users",
//     checkSchema(createUserValidationSchema),
//     (req, res) => {
//         const result = validationResult(req);
//         console.log(result);
//         if (!result.isEmpty()) return res.status(400).send({ errors: result.array() });
//         const data = matchedData(req);
//         const newUser = { id: mockUsers[mockUsers.length - 1].id + 1, ...data };
//         mockUsers.push(newUser);
//         return res.status(201).send(newUser);
//     }
// );

router.post("/api/users", checkSchema(createUserValidationSchema), async (req, res) => {
    const result = validationResult(req);
    if (!result.isEmpty()) return res.status(400).send({ errors: result.array() });

    const data = matchedData(req);
    data.password = await hashPassword(data.password);
    const newUser = new User(data);
    try {
        const savedUser = await newUser.save();
        return res.status(201).send(savedUser);
    } catch (err) {
        console.log(err);
        return res.sendStatus(400);
    }
});

router.put("/api/users/:id", resolveIndexByUserId, (req, res) => {
    const { body, findUserIndex } = req;
    mockUsers[findUserIndex] = { id: mockUsers[findUserIndex].id, ...body };
    return res.sendStatus(200);
});

// PATCH METHOD
router.patch("/api/users/:id", (req, res) => {
    const { body, params: { id } } = req;
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return res.sendStatus(400);
    const findUserIndex = mockUsers.findIndex((user) => user.id === parsedId);
    if (findUserIndex === -1) return res.sendStatus(404);
    mockUsers[findUserIndex] = { ...mockUsers[findUserIndex], ...body };
    return res.sendStatus(200);
})

// DELETE METHOD
router.delete("/api/users/:id", (req, res) => {
    const { params: { id } } = req;
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return res.sendStatus(400);
    const findUserIndex = mockUsers.findIndex((user) => user.id === parsedId);
    if (findUserIndex === -1) return res.sendStatus(404);
    mockUsers.splice(findUserIndex);
    return res.sendStatus(200);
})



export default router;