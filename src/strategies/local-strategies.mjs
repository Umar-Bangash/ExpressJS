import passport from "passport";
import { Strategy } from "passport-local";
import { User } from "../mongoose/schemas/user.mjs";
import {comparePassword} from "../utils/helpers.mjs";

// Runs once at login: decide what goes into the session (just the id)
passport.serializeUser((user, done) => {
    console.log(`Inside serialize user`);
    done(null, user.id);
});

passport.deserializeUser(async (id,done) => {
    console.log(`Inside Deserializer`);
    console.log(`Deserializing user ID: ${id}`);
    try {
        const findUser = await User.findById(id);
        if(!findUser) throw new Error("User Not Found");
        done(null,findUser);
    } catch(err) {
        done(err,null);
    }
})

export default passport.use(
    new Strategy( async (username, password, done) => {
    try {
        const findUser = await User.findOne({username})
        if (!findUser) throw new Error("User not found");
        if (!comparePassword(password,findUser.password))
            throw new Error("Bad Credential");
        done(null, findUser);
    } catch (err) {
        done(err, null);
    }
}))