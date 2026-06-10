import Express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import axios from 'axios';

const app = Express();
const port = 4002;
const eventBusUrl = process.env.EVENT_BUS_URL || 'http://event-bus-srv:4005/events';
const posts = {};
app.use(cors());
app.use(bodyParser.json());

app.get('/posts', (req,res)=>{
    res.send(posts);
});

const handleEvents = (type, data)=>{
    if (type === "PostCreated"){
        const {id, title} = data;
        posts[id] = {
            id, title, comments:[]
        };
    }
    if (type === 'CommentCreated'){
        const {id, content, postId, status} = data;
        if (!posts[postId]) {
            return;
        }
        posts[postId].comments.push({id, content,status});

    }
    if (type === 'CommentUpdated'){
        const {id, content, postId, status} = data;
        const post = posts[postId];
        if (!post) {
            return;
        }

        const comment = post.comments.find((comment)=>{
            return comment.id === id;
        })
        if (!comment) {
            return;
        }

        comment.status = status;
        comment.content = content;
    }
}

app.post('/events', (req,res)=>{
    const {type, data } = req.body;
    handleEvents(type,data);
    res.send({});
});

app.listen(port, async ()=>{
    console.log('Listening to port '+port);
    try {
        const res = await axios.get(eventBusUrl);
        for (let event of res.data){
            console.log('Handling Event: ',event.type);
            handleEvents(event.type, event.data);
        }
    } catch (error) {
        console.log('Could not fetch event history');
    }
});
