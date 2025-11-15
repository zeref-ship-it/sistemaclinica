// Arquivo auxiliar com todas as funções de consulta - ATUALIZADO

const API_BASE_URL = "http://localhost:3000";

// Função helper para tratar erros
async function handleResponse(response) {
    if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
    }
    return await response.json();
}

// Dashboard - Estatísticas gerais
async function carregarDashboard() {
    try {
        const resp = await fetch(`${API_BASE_URL}/dashboard`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
        throw error;
    }
}

// 1 - Pacientes que realizaram consultas em mais de uma especialidade
async function carregarConsulta1() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta1`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 1:", error);
        throw error;
    }
}

// 2 - Médicos com faturamento acima da média
async function carregarConsulta2() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta2`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 2:", error);
        throw error;
    }
}

// 3 - Consultas pagas por convênios específicos (Unimed e Amil)
async function carregarConsulta3() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta3`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 3:", error);
        throw error;
    }
}

// 4 - Médicos com mais atendimento por convênio
async function carregarConsulta4() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta4`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 4:", error);
        throw error;
    }
}

// 5 - Especialidades com maior faturamento
async function carregarConsulta5() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta5`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 5:", error);
        throw error;
    }
}

// 6 - Médicos sem consultas agendadas na próxima semana
async function carregarConsulta6() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta6`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 6:", error);
        throw error;
    }
}

// 7 - Pacientes atendidos por mais de um médico
async function carregarConsulta7() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta7`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 7:", error);
        throw error;
    }
}

// 8 - Total de faturamento por convênio
async function carregarConsulta8() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta8`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 8:", error);
        throw error;
    }
}

// 9 - Dias da semana com maior volume de consultas
async function carregarConsulta9() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta9`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 9:", error);
        throw error;
    }
}

// 10 - Média de consultas por paciente
async function carregarConsulta10() {
    try {
        const resp = await fetch(`${API_BASE_URL}/consulta10`);
        return await handleResponse(resp);
    } catch (error) {
        console.error("Erro na consulta 10:", error);
        throw error;
    }
}

// Funções utilitárias
function formatarMoeda(valor) {
    if (!valor && valor !== 0) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

function formatarData(data) {
    if (!data) return '-';
    const d = new Date(data);
    return d.toLocaleDateString('pt-BR');
}

function formatarDataHora(data) {
    if (!data) return '-';
    const d = new Date(data);
    return d.toLocaleString('pt-BR');
}

// Exportar para uso em módulos (opcional)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        carregarDashboard,
        carregarConsulta1,
        carregarConsulta2,
        carregarConsulta3,
        carregarConsulta4,
        carregarConsulta5,
        carregarConsulta6,
        carregarConsulta7,
        carregarConsulta8,
        carregarConsulta9,
        carregarConsulta10,
        formatarMoeda,
        formatarData,
        formatarDataHora
    };
}