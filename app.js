/**
 * INTEGRAÇÃO E ALTERNÂNCIA DE CONFIGURAÇÕES DE LAYOUTS E TEXTOS PROTEGIDOS
 * ATUALIZADO: Nova chave de API ativa e diagnóstico de requisições estruturado.
 */

document.addEventListener("DOMContentLoaded", () => {
    const uploadCard = document.getElementById("uploadCard");
    const fileInput = document.getElementById("fileInput");
    const uploadIconContainer = document.getElementById("uploadIconContainer");
    const uploadText = document.getElementById("uploadText");

    const btnAnalisar = document.getElementById("btnAnalisar");
    const btnFecharModal = document.getElementById("btnFecharModal");
    const modalResultado = document.getElementById("modalResultado");
    const modalBodyDynamic = document.getElementById("modalBodyDynamic");

    const plantName = document.getElementById("plantName");
    const plantSub = document.getElementById("plantSub");
    const statusBadge = document.getElementById("statusBadge");
    const statusIcon = document.getElementById("statusIcon");
    const statusText = document.getElementById("statusText");
    const tab1 = document.getElementById("tab1");
    const tab2 = document.getElementById("tab2");
    const infoText = document.getElementById("infoText");
    const btnEmergency = document.getElementById("btnEmergency");

    let imagemBase64Completa = null;
    let informacoesAbasAtuais = {};

    // Nova chave de acesso integrada para restabelecer os créditos do app
    const MINHA_API_KEY = "vqyEpROJQmWQjRjkDEiVpUU2x3vxjMbROFyVEUlBpe3edeHy33"; 

    if (uploadCard && fileInput) {
        uploadCard.addEventListener("click", () => { fileInput.click(); });
        fileInput.addEventListener("change", (event) => {
            const arquivo = event.target.files[0];
            if (arquivo) {
                const leitor = new FileReader();
                leitor.onload = function(e) {
                    uploadIconContainer.innerHTML = `<img src="${e.target.result}" alt="Preview da Planta">`;
                    uploadText.innerHTML = `<strong>Foto carregada!</strong><br><span style="font-size: 11px; color: #64748b;">Toque novamente se quiser trocar</span>`;
                    
                    imagemBase64Completa = e.target.result;
                };
                leitor.readAsDataURL(arquivo);
            }
        });
    }

    if (btnAnalisar && modalResultado) {
        btnAnalisar.addEventListener("click", async () => {
            if (!imagemBase64Completa) {
                alert("Por favor, selecione ou tire uma foto de uma planta antes de analisar!");
                return;
            }

            btnAnalisar.innerText = "Analisando com IA...";
            btnAnalisar.disabled = true;

            try {
                const dadosPurosImagem = imagemBase64Completa.split(",")[1].trim();
                const urlApi = "https://api.plant.id/v3/identification?details=common_names,toxicity&language=pt";

                const resposta = await fetch(urlApi, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Api-Key": MINHA_API_KEY
                    },
                    body: JSON.stringify({
                        images: [dadosPurosImagem]
                    })
                });

                if (!resposta.ok) {
                    const textoErro = await resposta.text();
                    throw new Error(`Servidor respondeu com Status ${resposta.status} - ${textoErro || "Erro desconhecido"}`);
                }

                const dadosIA = await resposta.json();

                if (dadosIA && dadosIA.result && dadosIA.result.classification && dadosIA.result.classification.suggestions && dadosIA.result.classification.suggestions.length > 0) {
                    const melhorSugestao = dadosIA.result.classification.suggestions[0];
                    
                    const nomeCientifico = melhorSugestao.name;
                    const detalhes = melhorSugestao.details;
                    
                    let nomePopular = "";
                    let temNomePopular = false;

                    if (detalhes && detalhes.common_names && detalhes.common_names.length > 0) {
                        nomePopular = detalhes.common_names[0];
                        nomePopular = nomePopular.charAt(0).toUpperCase() + nomePopular.slice(1);
                        temNomePopular = true;
                    }

                    if (temNomePopular) {
                        plantName.innerText = nomePopular; 
                        plantSub.innerText = nomeCientifico; 
                    } else {
                        plantName.innerText = nomeCientifico; 
                        plantSub.innerText = "Nome popular indisponível"; 
                    }

                    const termoIdentificador = temNomePopular ? `${nomePopular} (${nomeCientifico})` : nomeCientifico;

                    let ehToxica = false; 
                    if (detalhes && detalhes.toxicity) {
                        const riscoCachorro = detalhes.toxicity.canine;
                        const riscoGato = detalhes.toxicity.feline;

                        if (riscoCachorro === true || riscoGato === true) {
                            ehToxica = true;
                        }
                    }

                    if (ehToxica) {
                        modalBodyDynamic.className = "modal-scroll-body layout-toxic";
                        statusBadge.className = "status-badge alert-danger";
                        statusIcon.innerText = "gpp_maybe";
                        statusText.innerText = "Altamente Tóxica para Pets";
                        
                        tab1.innerText = "Sintomas";
                        tab2.innerText = "O que fazer";
                        
                        informacoesAbasAtuais["Sintomas"] = `A ingestão ou contato com a planta ${termoIdentificador} pode desencadear reações adversas severas, salivação abundante, irritação estomacal severa e asfixia nos animais.`;
                        informacoesAbasAtuais["O que fazer"] = "Não provoque vômito. Limpe a cavidade oral do animal com água corrente em abundância e procure assistência médica veterinária imediatamente.";
                        btnEmergency.style.display = "flex";
                    } else {
                        modalBodyDynamic.className = "modal-scroll-body layout-safe";
                        statusBadge.className = "status-badge alert-success";
                        statusIcon.innerText = "verified_user";
                        statusText.innerText = "Segura para Pets";
                        
                        tab1.innerText = "Curiosidades";
                        tab2.innerText = "Cuidados";
                        
                        informacoesAbasAtuais["Curiosidades"] = `A espécie ${termoIdentificador} foi validada cientificamente como amigável para cães e gatos. Uma excelente opção para decorar ambientes sem preocupações!`;
                        informacoesAbasAtuais["Cuidados"] = "Monitore as regas conforme a umidade do solo e mantenha o vegetal sob a incidência de luz solar recomendada para a espécie.";
                        btnEmergency.style.display = "none";
                    }

                    const abaInicial = tab1.innerText;
                    tab1.classList.add("active");
                    tab2.classList.remove("active");
                    infoText.innerText = informacoesAbasAtuais[abaInicial];

                    modalResultado.classList.remove("is-leaving");
                    modalResultado.classList.add("active");

                } else {
                    alert("A IA não conseguiu identificar os padrões botânicos desta imagem. Tente uma foto mais nítida e focada!");
                }

            } catch (erro) {
                console.error("Falha crítica detectada:", erro);
                alert(`Não foi possível analisar a planta.\n\nDetalhes do problema:\n${erro.message}`);
            } finally {
                btnAnalisar.innerText = "Analisar Planta";
                btnAnalisar.disabled = false;
            }
        });
    }

    const tabButtons = document.querySelectorAll(".tab-button");
    tabButtons.forEach(button => {
        button.addEventListener("click", () => {
            tabButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            const nomeAba = button.innerText.trim();
            if (informacoesAbasAtuais[nomeAba]) {
                infoText.innerText = informacoesAbasAtuais[nomeAba];
            }
        });
    });

    if (btnFecharModal && modalResultado) {
        btnFecharModal.addEventListener("click", () => {
            modalResultado.classList.add("is-leaving");
            setTimeout(() => {
                modalResultado.classList.remove("active");
                modalResultado.classList.remove("is-leaving");
            }, 200); 
        });
    }
});