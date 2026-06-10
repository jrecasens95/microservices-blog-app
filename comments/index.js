import Express from "express";
import bodyParser from "body-parser";
import {randomBytes} from "crypto";
import cors from 'cors';
import axios from 'axios';

const app = Express();
const port = 4001;
const eventBusUrl = process.env.EVENT_BUS_URL || 'http://event-bus-srv:4005/events';
const commentsByPostId = {};

app.use(bodyParser.json());
app.use(cors());

app.get("/posts/:id/comments",(req,res)=>{
 res.send(commentsByPostId[req.params.id] || []);
});

app.post("/posts/:id/comments",async (req, res)=>{
    if (!req.body.content || !req.body.content.trim()) {
        return res.status(400).send({ error: 'Comment content is required' });
    }

    const commentId = randomBytes(4).toString('hex');
    const content = req.body.content.trim();
    const comments = commentsByPostId[req.params.id] || [];
    comments.push({id:commentId, content, status:'pending'});
    commentsByPostId[req.params.id]= comments;

    await axios.post(eventBusUrl,{
        type:'CommentCreated',
        data:{
            id:commentId, content, postId:req.params.id, status:'pending'
        }
    });

    res.status(201).send(comments);

});
app.post('/events', async (req,res)=>{
    console.log("Recieved Events: ", req.body.type);
    const {type, data} = req.body;
    if(type === 'CommentModerated'){
        const { postId, id, content, status} = data;
        const comments = commentsByPostId[postId] || [];
        const comment = comments.find((comment)=>{
            return comment.id === id;
        });
        if (!comment) {
            return res.send({});
        }

        comment.status = status;
        await axios.post(eventBusUrl, {
            type:'CommentUpdated',
            data: {
                postId,
                id,
                content,
                status
            }
    });

    }
    res.send({});
})
app.listen(port, ()=> console.log("Listening on port "+ port));
