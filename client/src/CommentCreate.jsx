import React,{useState} from 'react';
import axios from 'axios';

const CommentCreate= ({ postId, onCommentCreated })=>{
    const [content, setContent] = useState('');
    const onSubmit = async (event)=>{
        event.preventDefault();
        if (!content.trim()) {
            return;
        }

        await axios.post(`/posts/${postId}/comments`,{content});
        setContent('');
        onCommentCreated?.();

    }

    return (
    <div>
        <form onSubmit={onSubmit} className ="form-group" >
            <label>New Comments</label>
            <input value={content} onChange={e =>setContent(e.target.value)} type="text" className="form-control"/>    
            <button className="btn btn-primary mt-2">Submit</button> 
        </form>

    </div>);

}
export default CommentCreate;
