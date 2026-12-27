import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', 
    required: true
  },
  content: {type: String, trim: true, default: '', maxlength: 3000},
  image: {type: String},
  likes: {type: Number, default: 0},
  likedBy: [{type: mongoose.Schema.Types.ObjectId, ref: 'User'}],
  comments: [{author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: String,
    createdAt: { type: Date, default: Date.now }}],
  createdAt: {type: Date, default: Date.now},
  editedAt: {type: Date}
});

postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ author: 1, createdAt: -1, _id: -1 });

const Post = mongoose.model('Post', postSchema);
export default Post;
