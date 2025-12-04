const express = require("express");
const sqlite3 = require("sqlite3");
const {Sequelize, DataTypes, Op, json} = require("sequelize");
const { SELECT } = require("sequelize/lib/query-types");

const app = express();

const port = 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const sequelize = new Sequelize({dialect:"sqlite",storage:":memory:",logging:false})


const Data=sequelize.define("Data",
    {
        jsonData:{
            type:DataTypes.TEXT,
            allowNull:false,
        }
    },
    {
        tableName:"data",
        timestamps:false,
    },
);

const User=sequelize.define("User",{
    name:{
        type:DataTypes.STRING,
        allowNull:false,
        validate:{notEmpty:true}
    },
    email:{
        type:DataTypes.STRING,
        allowNull:false,
        unique:true,
        validate:{isEmail:true}
    },
    password:
    {
        type:DataTypes.STRING,
        allowNull:false
    }
},
{
    tableName:"users",
    underscored:true,
    timestamps:true,
    updatedAt:false
}
);

const Product=sequelize.define("Product",{
    name:{
        type:DataTypes.STRING,
        allowNull:false,
        validate:{notEmpty:true}
    },
    description:{
        type:DataTypes.STRING,
        allowNull:false,
        validate:{notEmpty:true}
    },
    price:
    {
        type:DataTypes.INTEGER,
        allowNull:false
    },
    status:{
        type:DataTypes.STRING,
        allowNull:false
    }
},
{
    tableName:"Product",
    underscored:true,
    timestamps:true,
    updatedAt:false
}
);

const Article=sequelize.define("Article",{
    title:{
        type:DataTypes.STRING,
        allowNull:false,
        validate:{notEmpty:true}
    },
    content:{
        type:DataTypes.TEXT,
        allowNull:false,
        validate:{notEmpty:true}
    },
    author:
    {
        type:DataTypes.STRING,
        allowNull:false
    },
    publicity:
    {
        type:DataTypes.STRING,
        allowNull:false
    },
    category:
    {
        type:DataTypes.STRING,
        allowNull:false
    }
},
{
    tableName:"Article",
    underscored:true,
    timestamps:true,
    updatedAt:false
}
);

const SupportTicket=sequelize.define("Ticket",{
    name:{
        type:DataTypes.STRING,
        allowNull:false,
        validate:{notEmpty:true}
    },
    email:{
        type:DataTypes.STRING,
        allowNull:false,
        validate:{notEmpty:true}
    },
    theme:
    {
        type:DataTypes.STRING,
        allowNull:false
    },
    message:
    {
        type:DataTypes.TEXT,
        allowNull:false
    },
    status:{
      type:DataTypes.STRING,
      allowNull:false,
      validate:{notEmpty:true}
    }
},
{
    tableName:"SupportTicket",
    underscored:true,
    timestamps:true,
    updatedAt:false
}
);


//ÚTVONALAK
app.post("/login", login);
app.post("/contact", contact);





//USER CRUD
app.post("/users",createUser)//CREATE
app.get("/users",listUsers)//READ
app.get("/user/:id",getUser)//READ/user/1

app.put("/users/:id", updateUser); //users/12
app.delete("/users/:id", deleteUser); //users/12






//Product CRUD
app.post("/products",createProduct)//CREATE
app.get("/products",listProducts)//READ
app.get("/product/:id",getProduct)//READ/user/1

app.put("/products/:id", updateProduct); //users/12
app.delete("/products/:id", deleteProduct); //users/12

//Article CRUD
app.post("/artickles",createArticle)//CREATE
app.get("/artickles",listArticles)//READ
app.get("/artickle/:id",getArticle)//READ/user/1

app.put("/artickles/:id", updateArticle); //users/12
app.delete("/artickles/:id", deleteArticle); //users/12

//Ticket CRUD
app.post("/tickets",createTicket)//CREATE
app.get("/tickets",listTickets)//READ
app.get("/ticket/:id",getTicket)//READ/user/1

app.put("/tickets/:id", updateTicket); //users/12
app.delete("/tickets/:id", deleteTicket); //users/12


app.post("/add", addData);
app.get("/read", readData);

app.get("/stats",showStats)

//függvények
function login(req, res) {
  const { username, password } = req.body; //query-->az URL-ben látható, a body nem
  console.log(username);

  if (username && password) {
    res.json({ message: `Hello, ${username}` });
  } else {
    res.json({ message: `Kötelező megadni a nevet és a jelszót!` });
  }
}
function contact(req, res) {
  const { name, email, message } = req.body;

  if (name && email && message) {
    res.json({ status: "Message recieved", data: req.body });
  } else {
    res.status(400).json({ error: "All field are required" });
  }
}

async function updateUser(req, res) {
  try {
    // /users/2 ->body új adatok
  const userId = req.params.id;
  const { name, email } = req.body;
  //elsőnek megkell nézni létezik-e az adott ID-n user
  if (!name&&!email){
    return res.status(400).json({error:"Kötelező a name és email mező."})
  }
  
  const existing=User.findByPk(userId);
  if(!existing)return res.status(404).json({error:"User nem találtható"});

  if(email&&email!==existing.email){
    const clash=await User.findOne({where:{email,id:{[Op.ne]:userId}}})
    if (clash) return res.status(409).json({error:"Email már létezik"})
  }

  existing.name=name??existing.name;
  existing.email=email??existing.email;

  await existing.save();

  const fresh = await User.findByPk(userId,{attributes:["id","name","created_at"]})
  return res.json(fresh)

} catch (error) {
    return res.status(500).json({error:"Hiba a szerver oldalon"})
  }

}

async function updateProduct(req, res) {
  try {
    // /product/2 ->body új adatok
  const productId = req.params.id;
  const { name, price } = req.body;
  //elsőnek megkell nézni létezik-e az adott ID-n product
  if (!name&&!price){
    return res.status(400).json({error:"Kötelező a name és price mező."})
  }
  
  const existing=Product.findByPk(productId);
  if(!existing)return res.status(404).json({error:"Product nem találtható"});

 
  existing.name=name??existing.name;
  existing.price=price??existing.price;

  await existing.save();

  const fresh = await Product.findByPk(productId,{attributes:["id","name","content","price","status"]})
  return res.json(fresh)

} catch (error) {
    return res.status(500).json({error:"Hiba a szerver oldalon"})
  }

}

async function updateArticle(req, res) {
  try {
    // /users/2 ->body új adatok
  const articleId = req.params.id;
  const { title, category } = req.body;
  //elsőnek megkell nézni létezik-e az adott ID-n user
  if (!title&&!category){
    return res.status(400).json({error:"Kötelező a title és category mező."})
  }
  
  const existing=Article.findByPk(articleId);
  if(!existing)return res.status(404).json({error:"Article nem találtható"});


  existing.title=title??existing.title;
  existing.category=category??existing.category;

  await existing.save();

  const fresh = await Article.findByPk(articleId,{attributes:["id","title","category"]})
  return res.json(fresh)

} catch (error) {
    return res.status(500).json({error:"Hiba a szerver oldalon"})
  }

}

async function updateTicket(req, res) {
  try {
    // /users/2 ->body új adatok
  const ticketId = req.params.id;
  const { name, email } = req.body;
  //elsőnek megkell nézni létezik-e az adott ID-n user
  if (!name&&!email){
    return res.status(400).json({error:"Kötelező a name és email mező."})
  }
  
  const existing=SupportTicket.findByPk(ticketId);
  if(!existing)return res.status(404).json({error:"User nem találtható"});

  if(email&&email!==existing.email){
    const clash=await SupportTicket.findOne({where:{email,id:{[Op.ne]:ticketId}}})
    if (clash) return res.status(409).json({error:"Email már létezik"})
  }

  existing.name=name??existing.name;
  existing.email=email??existing.email;

  await existing.save();

  const fresh = await SupportTicket.findByPk(ticketId,{attributes:["id","name","theme"]})
  return res.json(fresh)

} catch (error) {
    return res.status(500).json({error:"Hiba a szerver oldalon"})
  }

}

async function deleteUser(req, res) {
    try{
        const userId=req.params.id;
        const deleted=await User.destroy({where:{id:userId}})
        if(deleted==0)return res.status(404).json({error:"User nem található"})
        return res.json({message:"User sikeresen törölve"})
    }catch{
        return res.status(500).json({error:"Hiba a szerver oldalon"})
    }
}

async function deleteProduct(req, res) {
    try{
        const productId=req.params.id;
        const deleted=await Product.destroy({where:{id:productId}})
        if(deleted==0)return res.status(404).json({error:"Product nem található"})
        return res.json({message:"Product sikeresen törölve"})
    }catch{
        return res.status(500).json({error:"Hiba a szerver oldalon"})
    }
}

async function deleteArticle(req, res) {
    try{
        const articleId=req.params.id;
        const deleted=await Article.destroy({where:{id:articleId}})
        if(deleted==0)return res.status(404).json({error:"article nem található"})
        return res.json({message:"article sikeresen törölve"})
    }catch{
        return res.status(500).json({error:"Hiba a szerver oldalon"})
    }
}

async function deleteTicket(req, res) {
    try{
        const ticketId=req.params.id;
        const deleted=await SupportTicket.destroy({where:{id:ticketId}})
        if(deleted==0)return res.status(404).json({error:"Ticket nem található"})
        return res.json({message:"Ticket sikeresen törölve"})
    }catch{
        return res.status(500).json({error:"Hiba a szerver oldalon"})
    }
}



async function addData(req, res) {
  try{
        const jsonData = JSON.stringify(req.body);
        if (!jsonData){
            return res.status(400).json({error:"Nincs felvehető adat"})
        }
        const data=await Data.create({jsonData});
        return res.status(201).json(data)
    }
    catch(err){
        return res.status(500).json({error:"Nem sikerült felvenni az adatot"})
    }
}

async function readData(req, res) {
  try {
    const datas=await Data.findAll()
    return res.json(datas)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function createUser(req,res){
    try{
        const {name,email,password}=req.body;
        if (!name || !email || !password){
            return res.status(400).json({error:"Name,email és password kötelező mező"})
        }
        const user=await User.create({name,email,password});

        const fresh=await User.findByPk(user.id,{attributes:["id","name","email"]})

        return res.status(201).json(fresh)
    }
    catch(err){
        if(err?.name=="SequelizeUniqueConstraintError"){
            return res.status(409).json({error:"Email már létezik!"})
        }
        return res.status(500).json({error:"Nem sikerült felvenni a felhasználót."})
    }
}

async function createProduct(req,res){
    try{
        const {name,description,price,status}=req.body;
        if (!name || !description || !price ||!status){
            return res.status(400).json({error:"Name,description és price, status kötelező mező"})
        }
        const product=await Product.create({name,description,price,status});

        const fresh=await Product.findByPk(product.id,{attributes:["id","name","description","price","status"]})

        return res.status(201).json(fresh)
    }
    catch(err){
        return res.status(500).json({error:"Nem sikerült felvenni a terméket."})
    }
}

async function createArticle(req,res){
    try{
        const {title,content,author,publicity,category}=req.body;
        if (!title || !content || !author || !publicity || !category){
            return res.status(400).json({error:"title,content és author kötelező mező"})
        }
        const article=await Article.create({title,content,author,publicity,category});

        const fresh=await Article.findByPk(article.id,{attributes:["id","title","content","author", "publicity","category"]})

        return res.status(201).json(fresh)
    }
    catch(err){
        return res.status(500).json({error:"Nem sikerült felvenni az article-t."})
    }
}

async function createTicket(req,res){
    try{
        const {name,email,theme,message,status}=req.body;
        if (!name || !email || !theme || !message || !status){
            return res.status(400).json({error:"Name,email és password kötelező mező"})
        }
        const ticket=await SupportTicket.create({name,email,theme,message,status});

        const fresh=await SupportTicket.findByPk(ticket.id,{attributes:["id","name","email","theme","message","status"]})

        return res.status(201).json(fresh)
    }
    catch(err){
        return res.status(500).json({error:"Nem sikerült felvenni a ticketet."})
    }
}

async function listUsers(req,res){
  try {
    const users=await User.findAll({attributes:["id","name","created_at"],order:[["id","ASC"]/*,["name","asc"]*/]})
    return res.json(users)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function listProducts(req,res){
  try {
    const products=await Product.findAll({attributes:["id","name","description","price","status"],order:[["id","ASC"]/*,["name","asc"]*/]})
    return res.json(products)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function listArticles(req,res){
  try {
    const articles=await Article.findAll({attributes:["id","title","content","author","publicity","category"],order:[["id","ASC"]/*,["name","asc"]*/]})
    return res.json(articles)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function listTickets(req,res){
  try {
    const tickets=await SupportTicket.findAll({attributes:["id","name","email","theme","message","status"],order:[["id","ASC"]/*,["name","asc"]*/]})
    return res.json(tickets)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

//szures min,max ar szerint
async function listProducts(req, res) {
  try {
    const { minPrice, maxPrice, name, status } = req.query;

    let whereClause = {};
    if (minPrice) whereClause.price = { [Op.gte]: minPrice };
    if (maxPrice) whereClause.price = { ...whereClause.price, [Op.lte]: maxPrice };
    if (name) whereClause.name = { [Op.iLike]: `%${name}%` }; // case-insensitive like
    if (status) whereClause.status = status;

    const products = await Product.findAll({
      where: whereClause,
      attributes: ["id", "name", "description", "price", "status"],
      order: [["id", "ASC"]],
    });
    return res.json({ message: "Products fetched successfully", data: products });
  } catch (err) {
    return res.status(500).json({ error: "Error fetching products" });
  }
}

//szures kategoria szerint
async function listArticles(req, res) {
  try {
    const { category, startDate, endDate, author } = req.query;

    let whereClause = {};
    if (category) whereClause.category = category;
    if (startDate || endDate) {
      whereClause.publicity = {
        [Op.between]: [
          startDate ? new Date(startDate) : new Date("1970-01-01"),
          endDate ? new Date(endDate) : new Date(),
        ],
      };
    }
    if (author) whereClause.author = { [Op.iLike]: `%${author}%` };

    const articles = await Article.findAll({
      where: whereClause,
      attributes: ["id", "title", "content", "author", "publicity", "category"],
      order: [["id", "ASC"]],
    });
    return res.json({ message: "Articles fetched successfully", data: articles });
  } catch (err) {
    return res.status(500).json({ error: "Error fetching articles" });
  }
}

//szures status szerint
async function listTickets(req, res) {
  try {
    const { status, email, sort } = req.query;

    let whereClause = {};
    if (status) whereClause.status = status;
    if (email) whereClause.email = email;

    const tickets = await SupportTicket.findAll({
      where: whereClause,
      attributes: ["id", "name", "email", "theme", "message", "status"],
      order: [["created_at", sort || "ASC"]],
    });

    return res.json({ message: "Tickets fetched successfully", data: tickets });
  } catch (err) {
    return res.status(500).json({ error: "Error fetching tickets" });
  }
}


async function getUser(req,res){
  try {
    const user=await User.findByPk(req.params.id,{attributes:["id","name","created_at"],order:[["id","ASC"]]})
    if(!user)return res.status(404).json({error:"Felhasználó nem létezik."})
    return res.json(user)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function getProduct(req,res){
  try {
    const product=await Product.findByPk(req.params.id,{attributes:["id","name","description","price","status"],order:[["id","ASC"]]})
    if(!product)return res.status(404).json({error:"Termék nem létezik."})
    return res.json(product)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function getArticle(req,res){
  try {
    const article=await Article.findByPk(req.params.id,{attributes:["id","title","content","author","publicity","category"],order:[["id","ASC"]]})
    if(!article)return res.status(404).json({error:"Article nem létezik."})
    return res.json(article)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}

async function getTicket(req,res){
  try {
    const ticket=await SupportTicket.findByPk(req.params.id,{attributes:["id","name","email","theme","message","status"],order:[["id","ASC"]]})
    if(!ticket)return res.status(404).json({error:"ticket nem létezik."})
    return res.json(ticket)
  } catch (err) {
    return res.status(500).json({error:"Nem sikerült a lekérdezés"})
  }
}


//ez a stats, és a szürések nem általam vannak.
async function showStats(req, res) {
  try {
    // Aktív termékek száma
    const activeProductsCount = await Product.count({ where: { status: "active" } });

    // Cikkek kategóriánként
    const categoryCount = await Article.findAll({
      attributes: ["category", [Sequelize.fn("COUNT", Sequelize.col("category")), "count"]],
      group: ["category"],
    });

    // Support ticketek státuszonként
    const ticketStatusCount = await SupportTicket.findAll({
      attributes: ["status", [Sequelize.fn("COUNT", Sequelize.col("status")), "count"]],
      group: ["status"],
    });

    return res.json({
      message: "Stats:",
      data: {
        activeProductsCount,
        categoryCount,
        ticketStatusCount,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Error fetching stats" });
  }
}




(async()=>{
try {
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(port,()=>{
        console.log("A szerver elindult.")
    })
} catch (error) {
    console.log("Nem sikerül elinditani a szervert.",error);
    process.exit(1);
}
})()