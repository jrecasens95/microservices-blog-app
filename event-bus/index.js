import Express from "express";
import bodyParser from 'body-parser';
import axios from 'axios';

const app  = Express();
const port = 4005;
const serviceEventUrls = [
    process.env.POSTS_EVENTS_URL || 'http://posts-clusterip-srv:4000/events',
    process.env.COMMENTS_EVENTS_URL || 'http://comments-srv:4001/events',
    process.env.QUERY_EVENTS_URL || 'http://query-srv:4002/events',
    process.env.MODERATION_EVENTS_URL || 'http://moderation-srv:4003/events'
];

const events = [];

app.use(bodyParser.json());
app.post('/events', async (req,res)=>{
    const event = req.body;
    events.push(event);
    await Promise.allSettled(
        serviceEventUrls.map((url) => axios.post(url, event))
    );

    res.send({ status:'OK'});

});
app.get('/events',(req,res)=>{
    res.send(events);
});


app.listen(port, ()=> console.log('Listening to port '+port));
