import {Router} from "express";

const router = Router();

router.get("/api/products", (req, res) => {
    console.log(req.headers.cookie);
    console.log(req.signedCookies);
    if(req.signedCookies.hello && req.signedCookies.hello === "world") {
        return res.send([
            {
                "productId": 101,
                "name": "Chicken",
                "Qty": 1000,
                "price": 10
            }
    ]);}
    return res.send({msg: "Sorry you need correct cookies"})
});

export default router;