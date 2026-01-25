import { Request, Response } from 'express';
import {UserService} from "../services";

const userService = new UserService();

export const getUsers = async (req: Request, res: Response) => {
  const users = await userService.getAllUsers();
  res.json({ success: true, data: users });
};

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await userService.getUserById(id);
  res.json({ success: true, data: user });
};

export const createUser = async (req: Request, res: Response) => {
  const { email, name } = req.body;
  const user = await userService.createUser({ email, name });
  res.status(201).json({ success: true, data: user });
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { email, name } = req.body;
  const user = await userService.updateUser(id, { email, name });
  res.json({ success: true, data: user });
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  await userService.deleteUser(id);
  res.json({ success: true, message: 'User deleted successfully' });
};
