import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    monthlyAllowance: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

userSchema.methods.setPassword = async function (password) {
  this.passwordHash = await bcrypt.hash(password, 12);
};
userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};
userSchema.methods.toPublic = function () {
  return { id: this.id, name: this.name, email: this.email, monthlyAllowance: this.monthlyAllowance };
};

export default mongoose.model('User', userSchema);
