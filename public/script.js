async function carregarConsulta(numero) {
    const titulos = {
        1: "Pacientes com Consultas em Mais de Uma Especialidade",
        2: "Médicos que Atenderam Mais de 2 Pacientes em Fevereiro/2025",
        3: "Consultas Pagas pelo Convênio Unimed",
        4: "Pacientes que Nunca Retornaram Após a Primeira Consulta",
        5: "Especialidades com Maior Faturamento",
        6: "Médicos Sem Consultas Agendadas na Semana Atual",
        7: "Pacientes Atendidos por Mais de Um Médico",
        8: "Total de Faturamento por Convênio",
        9: "Consultas Realizadas nos Últimos 30 Dias",
        10: "Média de Consultas por Paciente"
    };
    
    document.getElementById("titulo-consulta").innerHTML = `<h2>📊 ${titulos[numero]}</h2>`;
    document.getElementById("tabela").innerHTML = '<tr><td class="loading">⏳ Carregando dados...</td></tr>';
    
    try {
        const resposta = await fetch(`/consulta${numero}`);
        const dados = await resposta.json();
        montarTabela(dados);
    } catch (e) {
        console.error("Erro ao buscar dados:", e);
        document.getElementById("tabela").innerHTML = '<tr><td class="error">❌ Erro ao carregar dados!</td></tr>';
    }
}

function montarTabela(dados) {
    const tabela = document.getElementById("tabela");
    tabela.innerHTML = "";
    
    if (!dados || dados.length === 0) {
        tabela.innerHTML = "<tr><td class='loading'>Nenhum dado encontrado</td></tr>";
        return;
    }
    
    const colunas = Object.keys(dados[0]);
    
    let thead = "<tr>";
    colunas.forEach(col => {
        thead += `<th>${col}</th>`;
    });
    thead += "</tr>";
    
    let tbody = "";
    dados.forEach(item => {
        tbody += "<tr>";
        colunas.forEach(col => {
            tbody += `<td>${item[col] !== null ? item[col] : '-'}</td>`;
        });
        tbody += "</tr>";
    });
    
    tabela.innerHTML = thead + tbody;
}