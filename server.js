const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static(__dirname));

const users = {}; // ID နှင့် Socket ID ကို မှတ်ထားရန်

io.on('connection', (socket) => {
    socket.on('register', (id) => { users[id] = socket.id; });
    
    socket.on('invite', (data) => {
        if(users[data.targetId]) {
            io.to(users[data.targetId]).emit('invite-received', {from: data.myId});
        }
    });

    socket.on('accept', (inviterId) => {
        io.to(users[inviterId]).emit('game-start', {});
    });

    socket.on('roll', (data) => {
        io.to(users[data.targetId]).emit('opponent-rolled', data.val);
    });
});

http.listen(process.env.PORT || 3000, () => console.log('Server running...'));
