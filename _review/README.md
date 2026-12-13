# Apta Empresarial · revisão de 13/12/2026

Somente redesign-bilingual. Aguardar aprovação. Nenhum serviço foi provisionado. O site mantém Jekyll, o domínio, a logo e a fotografia originais. O layout conserva noindex durante a revisão.

## Mapa

| Português | English |
|---|---|
| / | /en/ |
| /pagamentos/ | /en/payments/ |
| /gestao-integrada/ | /en/financial-management/ |
| /consultoria/#diagnosis | /en/advisory/#diagnosis |
| /sobre/ | /en/about/ |
| /privacidade/ | /en/privacy/ |

A URL anterior /legal.html recebe o conteúdo de privacidade em inglês no layout atual. Textos finais nos arquivos das páginas. Sara Bernardes é o nome público nesta revisão. Sara Cargnin Advisory permanece na referência social. Não há newsletter.

## Diagnóstico separado

A prévia usa formulário local, quatro etapas, validação, limpeza e nenhuma transmissão. A faixa de receita é opcional e o campo pede a moeda. A Hanna aponta para a seção sem receber dados. O contato humano abre o aplicativo de e-mail, sem envio automático.

Dois rascunhos Tally não publicados. YjZ9lJ (PT) e DqVa6Z (EN). Quatro páginas, progresso, campos opcionais, ciência obrigatória, CAPTCHA e agradecimento. Após autorização, revisar aviso, prazo, operadores, campos, acessos e marca nos editores, publicar ambos e somente então configurar apta_tally_active como booleano true no Jekyll. Atualizar simultaneamente os avisos de privacidade. Nunca ativar com texto de prévia. Testar em homologação com endereços de teste autorizados, uso por teclado, altura do iframe, validação de servidor, CAPTCHA, confirmação, registro por idioma, exclusão e recebimento. Para voltar ao modo local, remover a configuração e gerar novamente.

No plano atual, as notificações padrão do proprietário não garantem entrega a contato@aptaempresarial.com.br. Destinatário personalizado e confirmação ao visitante exigem Pro. A exclusão automática exige Business. Nenhum upgrade. Configurar quando aprovado ou documentar revisão manual de entradas, confirmação pela equipe e exclusão mensal. Proposta sujeita à aprovação: acesso restrito à equipe de atendimento com MFA, excluir em até 90 dias do recebimento, inclusive cópias em e-mail, salvo relação contratual ou necessidade documentada. Não coletar dados antes da aprovação. Nenhum controle sobre a caixa corporativa foi alterado.

## Hanna

Hoje, menu estático fechado inicialmente. Não existe endpoint habilitado, texto livre, modelo, cookie, histórico ou código de IA no navegador. A identificação de IA deve mudar antes da primeira interação automatizada para “Atendimento por inteligência artificial” ou “AI-powered assistance”. Manter acesso humano permanente. Linguagem institucional, curiosa e objetiva, sem pressão, promessas ou personificação.

O protótipo Python em _review é independente do fornecedor. O cliente futuro só resolve identificadores conhecidos em textos públicos aprovados. O modelo não pode escrever no DOM. A lista inicial se limita às três opções de navegação. Não há justificativa econômica para um modelo só para esse menu. Ampliar a base exige aprovação de conteúdo versionada e novos testes. Não habilitar conversa livre com este protótipo.

## Arquitetura proposta

1. Manter Jekyll estático. Criar, apenas com aprovação, conta AWS isolada, sem federação com sistemas internos, redes compartilhadas ou leitura de repositórios privados. API Gateway HTTP aceita apenas POST JSON até 512 bytes na aplicação, rejeita campos repetidos e limita taxa. CORS limitado ao domínio, sem cookies. Usar limite de borda, desafio contra bots e teto global de gastos antes do modelo. Não tratar CORS como autenticação.
2. Lambda sem privilégios de administração, acesso a arquivos, e-mail, Tally, CRM, documentos, ERP ou contas internas. Base pública empacotada e imutável. Identidade de execução limitada à leitura da chave de parada e contadores dedicados. Sem ferramentas, pesquisa, anexos, memória ou URLs do visitante. Proxy de saída separado com destino fixo, sem redirecionamentos, injeta a chave restrita do modelo via Secrets Manager. Somente o proxy lê o segredo. Rotação e revogação fora do repositório.
3. Limitar no gateway e em contador compartilhado atômico por janela de 60 s. Referência local de cinco chamadas por identificador e 60 no total. Gerar índice opaco com HMAC rotativo no servidor a partir da origem de rede verificada. Descartar após a janela. Não aceitar identificador informado pelo visitante. Desativar logs de conteúdo, IP bruto e cabeçalhos. Apenas métricas agregadas, proposta de 30 dias. Proibir correlação com leads.
4. Adaptador Grok futuro sem estado, armazenamento desativado, modelo fixado após testes. Enviar somente idioma, categoria e rótulos aprovados. Buffer integral com teto e timeout. A saída precisa corresponder exatamente à categoria permitida. Sem transmissão de fragmentos para o visitante. Se o adaptador, quota, validação ou chave falhar, mostrar somente atendimento humano. O frontend deve validar o identificador novamente e cair para e-mail em caso de erro de rede.
5. Parada local com AdminGate em processo sem privilégios. Apenas root controla /etc/apta-hanna e seu arquivo enabled. Ausência, propriedade ou permissões inválidas bloqueiam. Remover o arquivo interrompe respostas na próxima leitura, inclusive ao final da geração. Nunca aceitar flags do visitante. Na AWS, substituir por leitura fortemente consistente de item dedicado DynamoDB antes e depois, sem cache. Apenas papel administrativo com MFA e auditoria pode gravar false. Também zerar concorrência reservada, bloquear rota e revogar segredo em incidente. Reativação com nova aprovação. Quota local não é distribuída. Nenhum mecanismo remoto foi implantado.
6. Avaliar DPA, suboperadores, localização, transferência internacional, retenção e incidentes. A documentação da API informa 30 dias de auditoria por padrão, sem treinamento, e opção ZDR por equipe. Exigir equipe isolada, confirmar ZDR e compatibilidade com chamadas sem estado, desativar logs e conferir contrato antes de qualquer ativação. Não presumir que store=false equivale a ZDR.

## Custos ilustrativos em USD

Etapa atual sem custo adicional contratado. Em 1.000 chamadas mensais com 500 tokens de entrada e 100 de saída faturados por chamada, Grok 4.7 a US$ 2 e US$ 6 por milhão respectivamente resulta em US$ 1,60. HTTP API a US$ 1 por milhão dá US$ 0,001. Lambda x86 em região americana, 256 MB por 2 s, 500 GB-s a US$ 0,0000166667 e US$ 0,20 por milhão de invocações dá cerca de US$ 0,0085. Subtotal variável aproximado US$ 1,61. Não é orçamento total. Exclui tokens adicionais, impostos, tráfego, contadores, proxy, NAT, proteção de borda, segredos, monitoramento e planos de formulários. Custos fixos podem superar a inferência. Revalidar região e preços antes de qualquer contratação.

- https://docs.grok.com/developers/faq/security
- https://docs.grok.com/developers/models
- https://aws.amazon.com/lambda/pricing/
- https://aws.amazon.com/api-gateway/pricing/
- https://tally.so/pricing

## Validação

Executar python -m unittest discover -s _review. 23 testes locais com provedor sintético incluindo tentativa de extração, identidade, dados privados, preços, saída indevida, fragmentos, indisponibilidade, timeout, falhas de validação, abuso e parada. Nenhum modelo real avaliado. Para a prévia HTML fornecida, executar python _review/preview_test.py com Playwright e Chromium. As 12 páginas foram testadas a 320, 390, 768 e 1440 px com idioma, navegação interna, imagens, abertura manual e Escape, formulário e ausência de requisições externas. Revisão visual desktop e mobile. Sem build Jekyll, auditoria integral de acessibilidade, validação de caixa de entrada, inventário completo do legado ou teste em aparelhos físicos. Antes do lançamento validar também página legada, links externos, leitor de tela e barreiras em ambiente isolado.


A [política obrigatória de segurança](HANNA-SECURITY.md) prevalece sobre qualquer orientação de ativação. O protótipo continua bloqueado.
