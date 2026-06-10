import React, { useState } from "react";
import PostCreate from "./PostCreate";
import PostList from "./PostList";

const AppComponent =  ()=>{
    const [refreshToken, setRefreshToken] = useState(0);
    const refreshPosts = () => setRefreshToken((current) => current + 1);

    return(
        <div className="container">
            <h1>Create Post</h1>
            <PostCreate onPostCreated={refreshPosts}/>
            <hr/>
            <h1>Posts</h1>
            <PostList refreshToken={refreshToken} />
        </div>
    );
}
export default AppComponent;
