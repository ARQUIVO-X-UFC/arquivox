import { registerUserService, loginUserService } from "./user.service.js"
export async function registerUserController(req, res, next) {
  try {
    const user = await registerUserService(req.body)
    res.status(201).json({ message: "Usuário registrado com sucesso", user })
  } catch (e) {
    next(e)
  }
}
export async function loginUserController(req, res, next) {
  try {
    const session = await loginUserService(req.body)
    res.status(200).json(session)
  } catch (e) {
    next(e)
  }
}
