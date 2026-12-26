import mongoose from 'mongoose';
import { connectToDatabase } from '@/infrastructure/mongo/connection';

it('vuelve a intentarlo si la primera conexión falla', async () => {
  const connect = jest.spyOn(mongoose, 'connect')
    .mockRejectedValueOnce(new Error('sin red'))
    .mockResolvedValue(mongoose);

  await expect(connectToDatabase()).rejects.toThrow('sin red');
  await connectToDatabase();
  await connectToDatabase();

  expect(connect).toHaveBeenCalledTimes(2);
});
