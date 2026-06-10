import Express from "express";
import { randomBytes } from "crypto";
import bodyParser from 'body-parser';
import cors from "cors";
import axios from 'axios';

const app = Express();
const port = 4000;
const eventBusUrl = process.env.EVENT_BUS_URL || 'http://event-bus-srv:4005/events';
const posts = {};

app.use(bodyParser.json());
app.use(cors());

app.get('/posts', (req, res) => {
    res.send(posts);
});
app.post('/posts/create', async (req, res) => {
    if (!req.body.title || !req.body.title.trim()) {
        return res.status(400).send({ error: 'Title is required' });
    }

    const id = randomBytes(4).toString('hex');
    const title = req.body.title.trim();
    posts[id] = {
        id, title
    };
    await axios.post(eventBusUrl,{
        type:'PostCreated',
        data: { id, title }
    });
    res.status(201).send(posts[id]);

});
app.post('/events', (req,res)=>{
    console.log("Recieved Events: ", req.body.type);

    res.send({});
})
app.listen(port, () => {
    console.log("Listening at port " + port)

});
