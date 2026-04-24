const { comparePassword } = require("../helpers/bcrypt");
const { OAuth2Client } = require('google-auth-library');
const { generateToken } = require("../helpers/jwt");
const { User } = require('../models')

class UserController {

  static async register(req, res, next) {
    try {
      // Don't use create() here because we don't want to trigger the beforeCreate hook until after validation
      const newUser =  await User.build(req.body);
      await newUser.validate();
      await newUser.save();
      await newUser.reload();
      res.status(201).json({ id: newUser.id, username: newUser.username, email: newUser.email });
    } catch (e) {
      next(e);
    }
  }

  static async login(req, res, next) {
    try {
      console.log(req.body)
      const { email, password } = req.body;
      const user = await User.findOne({ where: { email } });

      // If user is not found or password is invalid, throw an error
      if (!user) throw { name: "Unauthorized", message: "Invalid email or password" };

      const isPassValid = await comparePassword(password, user.password);
      if (!isPassValid) throw { name: "Unauthorized", message: "Invalid email or password" };

      // If authentication is successful, generate a token and send it in the response
      const payload = { id: user.id, username: user.username, email: user.email };
      const access_token = await generateToken(payload);
      res.status(200).json({ access_token });
    } catch (e) {
      next(e);
    }
  }

  static async googleLogin(req, res, next) {
    try {
      const client = new OAuth2Client()
      const { access_token_google } = req.headers;

      if (!access_token_google) throw {name: 'Unauthorized', message: 'Invalid token'}

      const ticket = await client.verifyIdToken({
        idToken: access_token_google,
        audience: process.env.GOOGLE_CLIENT_ID
      })

      console.log(ticket)

      if (!ticket.payload.email_verified) throw {name: 'Unauthorized', message: 'Invalid token'}

      const [user, created] = await User.findOrCreate({
        where: {email: ticket.payload.email}, 
        defaults: {
          //TODO: provide a way to allow the same account to log in using google and email-password
          username: ticket.payload.name || ticket.payload.email.split('@')[0],
          password: Date.now().toString() + Math.random().toString(),
          isOAuth: true
        }
      })

      // Logic for synchronizing between OAuth and regular logins
      /* if (!created && !user.isOAuth) {
        res.status(403).json({message})
      } */

      // Generate a token and send it in the response
      const payload = { id: user.id, username: user.username, email: user.email };
      const access_token = await generateToken(payload);
      res.status(200).json({ access_token, status: (created ? 'new' : 'existing') });
    } catch (e) {
      next(e);
    }
  }

  // Route for synchronizing between OAuth and regular logins
  /* static async syncAccount(req, res, next) {
    try {
      const { status } = req.body
      if (status === 'new') {

      } else if (status === 'existing') {
        let user = await User.findOne({where: {id: req.user.id}})

        if(!user) throw {name: 'NotFound', message: 'User not found!'}

        if

      } else throw {name: 'BadRequest', message: 'Invalid status'}
    } catch (e) {
      next(e)
    }
  } */
}

module.exports = UserController;