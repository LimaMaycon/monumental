const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve arquivos estáticos da própria pasta (index.html, painel.html)
app.use(express.static(__dirname));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Database setup
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Error opening database', err.message);
    else {
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            category TEXT,
            image TEXT,
            description TEXT
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS config (
            id INTEGER PRIMARY KEY,
            title TEXT,
            subtitle TEXT,
            quemSomos TEXT,
            especificacoes TEXT,
            arquitetos TEXT,
            logistica TEXT,
            conteConosco TEXT
        )`);
    }
});

// DEFAULT DATA
const defaultProducts = [
    { title: "Forro em Madeira Maciça", category: "Forro", image: "https://media.discordapp.net/attachments/1482393880706945085/1488301507894841344/teto.png", description: "Lambri em madeira maciça com secagem em estufa (12% umidade). Acabamento em Verniz PU fosco Sayerlack. Disponível em Freijó, Cumaru, Peroba Mica, Tauary e Curupixá." },
    { title: "Deck em Madeira Maciça", category: "Deck", image: "https://media.discordapp.net/attachments/1482393880706945085/1488301504430473226/deck.png", description: "Alta resistência a UV e umidade, com acabamento em óleo náutico de alta performance. Madeiras selecionadas: Cumaru e Garapeira. Em conformidade com normas IPT – Brasil." },
    { title: "Pisos em Madeira Maciça", category: "Pisos", image: "https://media.discordapp.net/attachments/1482393880706945085/1488301505709609092/piso.png", description: "Opções polidas sem verniz para obras novas ou prontas com verniz UV. Variedade nobre: Cumaru, Peroba Mica, Tauary e Carvalho Europeu Branco." },
    { title: "Portas Monumentais", category: "Design", image: "https://media.discordapp.net/attachments/1482393880706945085/1488301507488125209/Screenshot_1.png", description: "Portas sob medida com estrutura metálica interna anti-empenamento. Pivôs em aço inox reforçado e escadas personalizadas conforme a identidade do projeto." },
    { title: "Revestimentos Ripados", category: "Revestimentos", image: "https://media.discordapp.net/attachments/1482393880706945085/1488301506397601982/Screendwdwdwdshot_2.png", description: "Painéis ripados com precisão milimétrica. Medidas padrão ou customizadas. Opções em Cumaru, Freijó, Tauary e Peroba Mica." },
    { title: "Áreas de Piscina", category: "Deck", image: "https://media.discordapp.net/attachments/1482393880706945085/1488301505219006606/piscina.png", description: "Soluções completas para áreas molhadas. Resistência extrema e conforto térmico para ambientes externos de luxo." }
];

const defaultConfig = {
    id: 1,
    title: "Monumental do Brasil",
    subtitle: "Soluções de Luxo em Madeiras de Manejo Florestal",
    quemSomos: "Empresa especializada em madeiras de manejo florestal com rigoroso controle de qualidade e estética superior.\\nCertificação DOF – Documento de Origem Florestal, garantindo a legalidade de cada fibra.\\nSede em Jaraguá do Sul – SC, com logística estratégica para as principais capitais do Brasil.\\nAtuação: RJ | SP | SC | DF.",
    especificacoes: "Trabalhamos exclusivamente com madeira legalizada e certificada, processada com tecnologia de ponta.\\nProdução sob medida para projetos de alta complexidade.\\nSuporte técnico especializado para especificações em plantas e memoriais descritivos.\\nSoluções integradas para ambientes internos e áreas externas de alto tráfego.",
    arquitetos: "Entendemos a linguagem do design. Oferecemos suporte técnico consultivo desde a fase de concepção.\\nPersonalização total de medidas, texturas e acabamentos exclusivos.\\nAcompanhamento dedicado do projeto à execução final no canteiro de obras.",
    logistica: "Forros, decks e pisos: Prazo de produção estimado em 60 dias.\\nPortas, escadas e pergolados: Prazo de produção estimado em 90 dias.\\nLogística coordenada com frete pago diretamente à transportadora para total transparência.",
    conteConosco: "A união perfeita entre estética, técnica e sustentabilidade para o mercado de luxo.\\nNossa equipe técnica está pronta para viabilizar seu projeto mais ambicioso."
};

// Seed db if empty
db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (!err && row.count === 0) {
        let stmt = db.prepare("INSERT INTO products (title, category, image, description) VALUES (?, ?, ?, ?)");
        defaultProducts.forEach(p => stmt.run(p.title, p.category, p.image, p.description));
        stmt.finalize();
    }
});

db.get("SELECT COUNT(*) as count FROM config", (err, row) => {
    if (!err && row.count === 0) {
        let stmt = db.prepare("INSERT INTO config (id, title, subtitle, quemSomos, especificacoes, arquitetos, logistica, conteConosco) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        stmt.run(defaultConfig.id, defaultConfig.title, defaultConfig.subtitle, defaultConfig.quemSomos, defaultConfig.especificacoes, defaultConfig.arquitetos, defaultConfig.logistica, defaultConfig.conteConosco);
        stmt.finalize();
    }
});


// API ROUTES

app.get('/api/config', (req, res) => {
    db.get("SELECT * FROM config WHERE id = 1", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || defaultConfig);
    });
});

app.post('/api/config', (req, res) => {
    const { title, subtitle, quemSomos, especificacoes, arquitetos, logistica, conteConosco } = req.body;
    db.run(
        `UPDATE config SET title = ?, subtitle = ?, quemSomos = ?, especificacoes = ?, arquitetos = ?, logistica = ?, conteConosco = ? WHERE id = 1`,
        [title, subtitle, quemSomos, especificacoes, arquitetos, logistica, conteConosco],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products ORDER BY id ASC", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products', upload.single('imageFile'), (req, res) => {
    const { id, title, category, description, imageUrl } = req.body;
    let finalImage = imageUrl; // Keep original URL if no file uploaded
    
    // Se o usuário fez upload de um novo arquivo, atualiza a imagem
    if (req.file) {
        finalImage = '/uploads/' + req.file.filename;
    }

    if (!finalImage && !req.file) {
        return res.status(400).json({ error: 'Image is required' });
    }

    if (id) {
        db.run(
            `UPDATE products SET title = ?, category = ?, image = ?, description = ? WHERE id = ?`,
            [title, category, finalImage, description, id],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ id: parseInt(id), title, category, image: finalImage, description });
            }
        );
    } else {
        db.run(
            `INSERT INTO products (title, category, image, description) VALUES (?, ?, ?, ?)`,
            [title, category, finalImage, description],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ id: this.lastID, title, category, image: finalImage, description });
            }
        );
    }
});

app.delete('/api/products/:id', (req, res) => {
    const id = req.params.id;
    db.run(`DELETE FROM products WHERE id = ?`, id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, changes: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
