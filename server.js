import http from 'node:http'
import fs, { readFile } from 'node:fs/promises' 
const port = 5500;
//ssr server - server side rendenring
const server = http.createServer(async (request, response) => {
    const {url, method, headers} = request; //destructuring

    if(url === "/" && method === "GET"){
        const databaseContent = await fs.readFile("database.json", "utf-8");
        const database = JSON.parse(databaseContent); //converts back to JSON
        console.log(database);

        const template = await fs.readFile("index.html", "utf-8");
        const newTemplate = database.map((item) => `
            <tr> 
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.author}</td>
                <td>${item.lang}</td>
            </tr>
        `).join('');
        const newHTML = template.replace("THETABLE", newTemplate);

        response.setHeader('Content-Type', 'text/html', 'charset=utf-8');
        response.writeHead(200);
        response.end(newHTML);
    }
    else if(url === "/updateform" && method === "POST"){
        let reqBody = "";

        request.on('data', (chunk)=>{
            reqBody += chunk.toString();
        });
        request.on('end', async () => {
            console.log("Data arrived!" + reqBody);
            const formData = new URLSearchParams(reqBody); //converts to a sort of object
            const newItem = {
                id: formData.get('id'), //just a random number generated
                name: formData.get('name'),
                author: formData.get('author'),
                lang: formData.get('lang')
            }
            const databaseContent = await fs.readFile("database.json", "utf-8");
            const database = JSON.parse(databaseContent);
            database.push(newItem);
            await fs.writeFile("database.json", JSON.stringify(database), null, 2);
            
            response.setHeader('Content-Type', 'text/html', 'charset=utf-8');
            response.writeHead(302, {'location': '/'});
            response.end("Look At The Terminal");
        })
    }
});
server.listen(port, () => console.log("Server listening on port " + port)); 