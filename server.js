const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// 1 - Pacientes que realizaram consultas em mais de uma especialidade
app.get("/consulta1", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                p.id_paciente,
                p.nome AS paciente,
                COUNT(DISTINCT e.id_especialidade) AS qtd_especialidades,
                GROUP_CONCAT(DISTINCT e.nome ORDER BY e.nome SEPARATOR ', ') AS especialidades_consultadas
            FROM pacientes p
            INNER JOIN consultas c ON p.id_paciente = c.id_paciente
            INNER JOIN medicos m ON c.id_medico = m.id_medico
            INNER JOIN especialidades e ON m.id_especialidade = e.id_especialidade
            GROUP BY p.id_paciente, p.nome
            HAVING COUNT(DISTINCT e.id_especialidade) > 1
            ORDER BY qtd_especialidades DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 1:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 2 - Médicos com faturamento acima da média
app.get("/consulta2", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                m.id_medico,
                m.nome AS medico,
                e.nome AS especialidade,
                SUM(c.valor_pago) AS faturamento_total,
                COUNT(c.id_consulta) AS total_consultas,
                ROUND(AVG(c.valor_pago), 2) AS ticket_medio
            FROM medicos m
            INNER JOIN consultas c ON m.id_medico = c.id_medico
            INNER JOIN especialidades e ON m.id_especialidade = e.id_especialidade
            WHERE c.status_pagamento = 'pago'
            GROUP BY m.id_medico, m.nome, e.nome
            HAVING SUM(c.valor_pago) > (
                SELECT AVG(valor_pago) FROM consultas WHERE status_pagamento = 'pago'
            )
            ORDER BY faturamento_total DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 2:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 3 - Consultas pagas por convênios específicos (Unimed e Amil)
app.get("/consulta3", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                conv.nome AS convenio,
                COUNT(c.id_consulta) AS total_consultas,
                SUM(c.valor) AS valor_total,
                SUM(c.valor_pago) AS valor_pago_convenio,
                SUM(c.valor - c.valor_pago) AS valor_paciente,
                ROUND(AVG(conv.percentual_cobertura), 2) AS percentual_medio_cobertura
            FROM consultas c
            INNER JOIN convenios conv ON c.id_convenio = conv.id_convenio
            WHERE conv.nome IN ('Unimed', 'Amil')
                AND c.status_pagamento = 'pago'
            GROUP BY conv.nome
            ORDER BY valor_total DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 3:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 4 - Médicos com mais atendimento por convênio
app.get("/consulta4", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                m.nome AS medico,
                conv.nome AS convenio,
                COUNT(c.id_consulta) AS total_consultas,
                SUM(c.valor_pago) AS faturamento
            FROM consultas c
            INNER JOIN medicos m ON c.id_medico = m.id_medico
            INNER JOIN convenios conv ON c.id_convenio = conv.id_convenio
            WHERE c.status_pagamento = 'pago'
            GROUP BY m.nome, conv.nome
            ORDER BY total_consultas DESC
            LIMIT 20
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 4:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 5 - Especialidades com maior faturamento
app.get("/consulta5", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                e.id_especialidade,
                e.nome AS especialidade,
                COUNT(c.id_consulta) AS total_consultas,
                SUM(c.valor) AS faturamento_total,
                ROUND(AVG(c.valor), 2) AS ticket_medio,
                SUM(c.valor_pago) AS valor_recebido,
                SUM(c.valor - c.valor_pago) AS valor_pacientes
            FROM especialidades e
            INNER JOIN medicos m ON e.id_especialidade = m.id_especialidade
            INNER JOIN consultas c ON m.id_medico = c.id_medico
            WHERE c.status_pagamento = 'pago'
            GROUP BY e.id_especialidade, e.nome
            ORDER BY faturamento_total DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 5:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 6 - Médicos sem consultas agendadas na próxima semana
app.get("/consulta6", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                m.id_medico,
                m.nome AS medico,
                m.crm,
                e.nome AS especialidade,
                m.telefone,
                m.email,
                (SELECT MAX(data_consulta) 
                 FROM consultas 
                 WHERE id_medico = m.id_medico) AS ultima_consulta
            FROM medicos m
            INNER JOIN especialidades e ON m.id_especialidade = e.id_especialidade
            WHERE m.status = 'ativo'
                AND m.id_medico NOT IN (
                    SELECT DISTINCT id_medico
                    FROM consultas
                    WHERE data_consulta BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
                )
            ORDER BY m.nome
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 6:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 7 - Pacientes atendidos por mais de um médico
app.get("/consulta7", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                p.id_paciente,
                p.nome AS paciente,
                COUNT(DISTINCT c.id_medico) AS qtd_medicos_diferentes,
                GROUP_CONCAT(DISTINCT m.nome ORDER BY m.nome SEPARATOR ' | ') AS medicos,
                COUNT(c.id_consulta) AS total_consultas
            FROM pacientes p
            INNER JOIN consultas c ON p.id_paciente = c.id_paciente
            INNER JOIN medicos m ON c.id_medico = m.id_medico
            GROUP BY p.id_paciente, p.nome
            HAVING COUNT(DISTINCT c.id_medico) > 1
            ORDER BY qtd_medicos_diferentes DESC, total_consultas DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 7:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 8 - Total de faturamento por convênio
app.get("/consulta8", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                conv.id_convenio,
                conv.nome AS convenio,
                conv.tipo_plano,
                COUNT(c.id_consulta) AS total_consultas,
                SUM(c.valor) AS faturamento_bruto,
                SUM(c.valor_pago) AS valor_pago_convenio,
                SUM(c.valor - c.valor_pago) AS valor_pago_paciente,
                ROUND(AVG(c.valor), 2) AS ticket_medio,
                ROUND((SUM(c.valor_pago) / SUM(c.valor)) * 100, 2) AS percentual_cobertura_real
            FROM convenios conv
            LEFT JOIN consultas c ON conv.id_convenio = c.id_convenio
            WHERE c.status_pagamento = 'pago'
            GROUP BY conv.id_convenio, conv.nome, conv.tipo_plano
            ORDER BY faturamento_bruto DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 8:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 9 - Dias da semana com maior volume de consultas
app.get("/consulta9", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                CASE DAYOFWEEK(c.data_consulta)
                    WHEN 1 THEN 'Domingo'
                    WHEN 2 THEN 'Segunda-feira'
                    WHEN 3 THEN 'Terça-feira'
                    WHEN 4 THEN 'Quarta-feira'
                    WHEN 5 THEN 'Quinta-feira'
                    WHEN 6 THEN 'Sexta-feira'
                    WHEN 7 THEN 'Sábado'
                END AS dia_semana,
                COUNT(c.id_consulta) AS total_consultas,
                SUM(c.valor) AS faturamento_dia,
                ROUND(AVG(c.valor), 2) AS ticket_medio
            FROM consultas c
            WHERE c.status_pagamento = 'pago'
            GROUP BY DAYOFWEEK(c.data_consulta), dia_semana
            ORDER BY total_consultas DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 9:", error);
        res.status(500).json({ erro: error.message });
    }
});

// 10 - Média de consultas por paciente
app.get("/consulta10", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                ROUND(AVG(consultas_por_paciente), 2) AS media_consultas_por_paciente,
                MIN(consultas_por_paciente) AS minimo_consultas,
                MAX(consultas_por_paciente) AS maximo_consultas,
                COUNT(DISTINCT id_paciente) AS total_pacientes
            FROM (
                SELECT 
                    p.id_paciente,
                    p.nome,
                    COUNT(c.id_consulta) AS consultas_por_paciente
                FROM pacientes p
                LEFT JOIN consultas c ON p.id_paciente = c.id_paciente
                GROUP BY p.id_paciente, p.nome
            ) AS subconsulta
        `);
        res.json(rows);
    } catch (error) {
        console.error("Erro na consulta 10:", error);
        res.status(500).json({ erro: error.message });
    }
});

// Dashboard - Estatísticas gerais
app.get("/dashboard", async (req, res) => {
    try {
        const [stats] = await db.query(`
            SELECT 
                (SELECT COUNT(*) FROM pacientes) AS total_pacientes,
                (SELECT COUNT(*) FROM medicos WHERE status = 'ativo') AS total_medicos,
                (SELECT COUNT(*) FROM consultas WHERE status_pagamento = 'pago') AS total_consultas_pagas,
                (SELECT COUNT(*) FROM consultas WHERE status_pagamento = 'pendente') AS total_consultas_pendentes,
                (SELECT SUM(valor) FROM consultas WHERE status_pagamento = 'pago') AS faturamento_total,
                (SELECT COUNT(*) FROM especialidades) AS total_especialidades
        `);
        res.json(stats[0]);
    } catch (error) {
        console.error("Erro no dashboard:", error);
        res.status(500).json({ erro: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📊 Dashboard disponível em http://localhost:${PORT}`);
});