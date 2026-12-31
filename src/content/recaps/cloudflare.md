## o-que-e-a-cloudflare
- A Cloudflare fica entre o visitante e o servidor do site.
- Ela responde pelo endereço do site, guarda cópias e filtra ataques.
- Ela também hospeda código, arquivos e bancos de dados.
- Dá para começar no plano grátis, sem trocar de hospedagem.

## cloudflare-entre-o-visitante-e-o-site
- Um proxy reverso recebe o pedido no lugar do servidor verdadeiro.
- O servidor verdadeiro se chama origem.
- O visitante vê o endereço da Cloudflare; a origem vê a Cloudflare chegando.
- O endereço real do visitante vai na etiqueta CF-Connecting-IP.

## rede-da-cloudflare
- A rede estava em 348 cidades em dezembro de 2026, com dezenas no Brasil.
- Anycast é um só endereço anunciado de muitos lugares.
- As estradas da internet levam cada pessoa ao ponto mais próximo.
- Cada data center roda os mesmos serviços.

## o-que-fazer-com-a-cloudflare
- Existem quatro grupos: site, programação, empresa e redes.
- O grupo do site é o ponto de partida de quase todo mundo.
- Workers, R2 e D1 permitem criar o sistema inteiro sem servidor próprio.
- Para site novo, a recomendação oficial é Workers, no lugar do Pages.

## cloudflare-cloudfront-fastly-e-akamai
- As quatro entregam cópias do site perto do visitante.
- CloudFront combina com quem já está na AWS.
- Fastly dá muito controle por código e limpeza rápida do cache.
- Akamai é a mais antiga e atende grandes contratos.
- A Cloudflare junta DNS, proteção e código, com entrada grátis.

## planos-da-cloudflare
- O plano é por domínio, e não por conta.
- O Free já traz DNS, cadeado, cache e proteção contra DDoS sem medição.
- O Pro acrescenta regras de segurança gerenciadas e otimização de imagens.
- O Business traz conversa ao vivo com o suporte e garantia de 100% no ar.

## custo-da-cloudflare
- Plano de domínio é preço fixo; produtos por uso crescem com o movimento.
- O que não é ligado não é cobrado.
- O aviso de orçamento manda e-mail, mas não desliga nada.
- Só Workers e Durable Objects têm limite de gasto que bloqueia.

## criar-conta-na-cloudflare
- Quem controla a conta da Cloudflare controla o endereço do site.
- Use uma senha única e ligue a verificação em duas etapas no primeiro dia.
- Guarde os códigos de backup fora do computador.
- O e-mail da conta não deve depender do domínio que ela administra.

## adicionar-dominio-na-cloudflare
- Domínio adicionado vira uma zona, com configurações próprias.
- A busca automática de registros ajuda, mas pode deixar algo de fora.
- Compare com a lista do provedor antigo antes de seguir.
- Até trocar os nameservers, nada muda para os visitantes.

## trocar-os-nameservers
- Nameserver é o computador que responde pelos endereços do domínio.
- A troca é feita onde o domínio foi comprado.
- Desligue o DNSSEC antigo antes de trocar.
- Deixe só os dois nomes que a Cloudflare indicou.

## nuvem-laranja-e-nuvem-cinza
- Laranja significa que o tráfego passa pela Cloudflare.
- Cinza significa que ela só informa o endereço do servidor.
- Só registros A, AAAA e CNAME podem ficar laranja.
- E-mail, SSH e verificações ficam no cinza.

## conferir-a-cloudflare
- Confira primeiro o DNS, depois os cabeçalhos e por fim o cadeado.
- As etiquetas server e cf-ray provam que o pedido passou pela Cloudflare.
- cdn-cgi/trace mostra o data center e o protocolo usado.
- Teste também o e-mail, porque ele não aparece no navegador.

## painel-da-cloudflare
- O menu da conta traz Workers, cobrança e membros.
- O menu do domínio traz DNS, SSL/TLS, cache, segurança e regras.
- A busca encontra telas mais depressa que o menu.
- Pause e Development Mode servem para descobrir de quem é a culpa.

## entrar-na-cloudflare-sem-derrubar
- Mude uma coisa por vez, e confira antes da próxima.
- Comece com todos os registros na nuvem cinza.
- Espere o certificado da borda ficar ativo antes do laranja.
- Tenha escrito como voltar atrás.

## dns-com-a-cloudflare
- DNS é a agenda que troca nome por endereço numérico.
- Quem pergunta é o resolvedor; quem sabe a resposta é o autoritativo.
- A Cloudflare tem os dois serviços, e eles são independentes.
- Se o DNS falha, o site some, mesmo com o servidor funcionando.

## registros-a-aaaa-e-cname
- A leva o nome a um endereço IPv4.
- AAAA leva a um endereço IPv6.
- CNAME diz que um nome é apelido de outro nome.
- Um nome com CNAME não aceita outros registros A, AAAA ou CNAME.
- Só estes três tipos podem usar a nuvem laranja.

## registros-mx-txt-srv-e-caa
- MX diz qual servidor recebe os e-mails do domínio.
- TXT guarda bilhetes, como provas de posse e regras de e-mail.
- SRV informa o endereço e a porta de um serviço.
- CAA lista quais empresas podem emitir certificado para o domínio.
- Todos ficam sempre na nuvem cinza.

## cname-na-raiz-do-dominio
- O padrão do DNS não aceita CNAME em exemplo.com.br, só em subdomínios.
- CNAME flattening segue o apelido e responde com o endereço final.
- Na raiz, isso acontece sozinho em todos os planos.
- Nos outros nomes cinza, é opcional e pede plano pago.

## ttl-e-propagacao
- TTL é por quantos segundos uma resposta de DNS pode ser reaproveitada.
- Na nuvem laranja ele é Auto, 300 segundos, e não muda.
- Na cinza, você escolhe entre 60 segundos e um dia.
- Baixe o TTL antes de uma mudança, e não durante.

## dominio-curinga
- O asterisco vale para qualquer nome sem registro próprio.
- Um registro específico sempre ganha do curinga.
- O curinga cobre vários andares, mas o certificado grátis cobre só um.
- Todos os planos podem usar curinga na nuvem laranja.

## importar-e-exportar-dns
- O formato se chama arquivo de zona e é aceito por quase todo provedor.
- Nomes completos precisam de um ponto no fim.
- Ao importar, você escolhe se os registros entram na nuvem laranja.
- Um arquivo exportado por mês é um seguro barato.

## dnssec
- Sem assinatura, uma resposta falsa de DNS parece igual à verdadeira.
- DNSSEC assina cada resposta com uma chave do dono do domínio.
- O registro DS, no registrador, prova que a chave é a certa.
- Desligue antes de trocar de provedor de DNS; ligue depois.

## dns-parcial-e-secundario
- Completo é o jeito comum, com os nameservers da Cloudflare.
- Parcial mantém o DNS em outro provedor e passa só alguns nomes.
- Secundário usa dois provedores de DNS ao mesmo tempo.
- O parcial pede o plano Business ou Enterprise.

## erros-comuns-de-dns
- NXDOMAIN quer dizer que o nome não existe para quem respondeu.
- SERVFAIL costuma ser DNSSEC quebrado.
- Compare a resposta do seu nameserver com a de um resolvedor público.
- E-mail parado depois da mudança é quase sempre MX faltando ou na nuvem laranja.

## registrar-dominio-na-cloudflare
- O preço é o do atacado, na compra e na renovação.
- O domínio fica preso ao DNS da Cloudflare enquanto estiver registrado lá.
- As terminações .br não estão na lista; para elas, use o Registro.br.
- Confirme o e-mail de contato, ou o domínio pode ser suspenso.

## transferir-dominio-para-a-cloudflare
- Transferir muda o registrador, e não a hospedagem.
- O domínio precisa estar ativo na Cloudflare antes.
- É preciso ter mais de 60 dias de registro, estar destravado e ter o código de autorização.
- A maioria das transferências acrescenta um ano ao vencimento.

## dns-1-1-1-1
- 1.1.1.1 é um resolvedor público e grátis.
- 1.1.1.2 bloqueia endereços maliciosos; 1.1.1.3 também bloqueia conteúdo adulto.
- Usar DNS criptografado impede a rede de ler as suas perguntas.
- Ele não é VPN e não esconde o seu endereço dos sites.

## dns-dinamico-pela-api
- A maioria das casas tem um endereço de internet que muda.
- DNS dinâmico é um programa que confere e atualiza o registro.
- O token só precisa de permissão para editar o DNS de um domínio.
- Para publicar algo de casa, o Tunnel costuma ser melhor.

## spf-dkim-e-dmarc-na-cloudflare
- SPF lista os servidores que podem enviar pelo domínio.
- DKIM assina cada mensagem.
- DMARC diz o que fazer com as que falham e pede relatórios.
- Domínio que não envia e-mail também precisa dos três, dizendo não.
- O DMARC Management lê os relatórios por você.

## https-em-duas-viagens
- Existem duas conexões, do visitante à Cloudflare e dela ao seu servidor.
- Cada conexão tem o seu próprio certificado.
- O cadeado do navegador só fala da primeira.
- A Cloudflare abre o conteúdo no meio do caminho para poder filtrar e guardar.

## modos-de-ssl-da-cloudflare
- O modo controla só a segunda viagem, da Cloudflare à origem.
- Flexible deixa essa viagem aberta.
- Full fecha, mas aceita qualquer certificado.
- Full (strict) fecha e confere de quem é o certificado.
- O modo automático sobe de nível sozinho, com testes graduais.

## evitar-o-modo-flexible
- No Flexible, a Cloudflare fala com o servidor sem criptografia.
- O visitante vê o cadeado e acredita que tudo está protegido.
- Senhas e dados pessoais passam abertos pela internet.
- Ele também causa o loop de redirecionamento.
- A alternativa é grátis e leva dez minutos.

## certificados-da-borda
- O Universal SSL é grátis e sai em até 24 horas.
- Ele cobre a raiz e um nível de subdomínio.
- Vale 90 dias, e a renovação começa 30 dias antes do fim.
- Só aparece em nomes com a nuvem laranja.

## certificado-de-origem
- O certificado de origem é grátis e pode durar até 15 anos.
- Só a Cloudflare confia nele; navegadores mostram alerta.
- A chave privada aparece uma única vez.
- Ninguém avisa quando ele vai vencer: anote a data.

## sempre-https-e-hsts
- Always Use HTTPS redireciona todo pedido http para https.
- HSTS faz o navegador nem tentar http.
- Ligue o primeiro logo; o segundo, só depois de semanas estável.
- HSTS não dá para desfazer nos navegadores que já decoraram.

## versao-minima-do-tls
- TLS 1.0 e 1.1 são antigos e têm falhas conhecidas.
- 1.2 é o mínimo recomendado para quase todo site.
- Exigir 1.3 barra aparelhos e programas mais velhos.
- A escolha vale para o domínio inteiro no plano comum.

## loop-de-redirecionamento
- O loop aparece quando duas partes redirecionam em sentidos opostos.
- A causa mais comum é o modo Flexible com servidor que força https.
- Full (strict) resolve, sem apagar regra nenhuma.
- Siga os saltos com curl antes de mexer em qualquer coisa.

## so-a-cloudflare-chega-na-origem
- Quem descobre o IP do servidor pula todas as proteções.
- O filtro por IP é o mínimo, mas os endereços são de todos os clientes.
- Authenticated Origin Pulls prova que o pedido veio da rede dela.
- Com certificado próprio, prova que veio do seu domínio.
- O Tunnel elimina a porta.

## mtls-com-clientes-na-cloudflare
- No mTLS, o cliente também apresenta certificado.
- Serve para APIs, parceiros, caixas de loja e sensores.
- Ligar o recurso só confere; uma regra é que bloqueia.
- Fora do Enterprise, são até 100 certificados ativos por zona.

## certificados-avancados-na-cloudflare
- O complemento custa US$ 10 por mês por domínio.
- Ele cobre vários níveis de subdomínio e até 50 nomes por certificado.
- Total TLS cria sozinho um certificado para cada nome laranja.
- Certificado próprio exige plano Business e renovação manual.

## criptografia-pos-quantica-na-cloudflare
- O risco é gravar hoje para abrir no futuro.
- A troca de chaves híbrida junta o método atual e um novo.
- Na primeira viagem, já está ligada em todos os planos.
- Na segunda, depende do seu servidor.
- Ela só existe com TLS 1.3.

## ssl-for-saas
- O cliente usa o endereço dele e o seu sistema responde.
- Ele cria um único CNAME; o certificado sai sozinho.
- Cem domínios estão incluídos; depois, US$ 0,10 cada.
- Seu programa precisa saber de quem é cada endereço.

## o-que-e-cdn
- CDN guarda cópias dos arquivos em muitas cidades.
- O visitante recebe da cidade mais próxima, e não do seu servidor.
- A distância custa tempo, e nenhum servidor rápido apaga isso.
- Na Cloudflare, a CDN liga junto com a nuvem laranja.

## o-que-a-cloudflare-guarda
- A decisão é pela extensão no endereço, e não pelo tipo do conteúdo.
- HTML e JSON não entram sem uma regra.
- Um Set-Cookie na resposta impede a cópia.
- Sem Cache-Control, uma resposta 200 fica até 2 horas.

## cf-cache-status
- HIT veio da cópia; MISS foi buscar e guardou.
- DYNAMIC nem procurou; BYPASS procurou e não pôde guardar.
- EXPIRED, REVALIDATED, UPDATING e STALE falam de cópia vencida.
- O cabeçalho Age mostra há quantos segundos a cópia foi feita.

## cache-control-na-pratica
- max-age diz por quantos segundos a cópia vale.
- private deixa só o navegador guardar; no-store não deixa ninguém.
- no-cache guarda, mas confere antes de usar.
- Arquivo com hash no nome pode durar um ano.

## tempo-na-borda-e-no-navegador
- Edge TTL é o prazo da cópia na Cloudflare.
- Browser TTL é o prazo da cópia no aparelho da pessoa.
- A borda você limpa; o navegador, não.
- A regra de ouro é prazo curto no navegador e longo na borda.

## chave-do-cache
- A chave é o nome da cópia dentro da guarda.
- Por padrão ela inclui o endereço inteiro, com tudo depois do "?".
- Marcas de campanha, como utm_source, criam cópias repetidas.
- Chave de menos mistura gente; chave de mais desperdiça espaço.

## cache-rules
- Uma regra tem um filtro e um conjunto de ajustes.
- Bypass cache manda pular; Eligible for cache deixa guardar.
- Todas as que combinam se somam; no conflito, vale a última.
- Você ainda depende do que a origem responde, a não ser que fixe o tempo.

## guardar-html-no-cache
- HTML guardado é o maior ganho de velocidade para site de conteúdo.
- Só entra a página que é igual para qualquer visitante.
- Prazo curto já segura quase todo o pico.
- Ao publicar, limpe só as páginas que mudaram.

## limpar-o-cache-da-cloudflare
- Dá para limpar por endereço, prefixo, nome, etiqueta ou tudo.
- Todas as formas estão em todos os planos.
- Etiqueta junta páginas que mudam pelo mesmo motivo.
- Invalidar pede para conferir; limpar joga a cópia fora.

## tiered-cache
- Sem camadas, cada cidade busca a sua cópia na origem.
- Com camadas, elas perguntam antes a uma cidade central.
- O tipo Smart está em todos os planos, sem custo extra.
- Vale ligar em quase todo site.

## cache-reserve
- O cache comum expulsa o que ninguém pede; este, não.
- É pago por espaço, gravações e leituras.
- Só entra arquivo com prazo de 10 horas ou mais.
- Compensa quando a origem cobra caro por saída de dados.

## stale-while-revalidate-na-cloudflare
- Sem isso, um visitante azarado espera a origem a cada vencimento.
- Com isso, a cópia vencida serve por mais um tempo.
- A resposta traz cf-cache-status UPDATING.
- s-maxage, no-cache e must-revalidate desligam o recurso.

## nao-guardar-pagina-com-login
- O cache não sabe quem é o visitante, só o endereço.
- A origem deve mandar private, no-store em página pessoal.
- Uma regra por cookie de sessão pula o cache de quem entrou.
- Se vazou, limpe o cache na hora.

## modo-de-desenvolvimento-da-cloudflare
- Suspende o cache da borda por três horas e volta sozinho.
- Não apaga as cópias que já existem.
- Não alcança o cache do navegador.
- Vale para o domínio inteiro, com visitantes e tudo.

## por-que-o-cache-nao-pega
- Peça o mesmo endereço duas vezes antes de tudo.
- Sem o cabeçalho cf-cache-status, o pedido nem passou pelo cache da Cloudflare.
- DYNAMIC é decisão do pedido; BYPASS é decisão da resposta.
- MISS repetido quase sempre é endereço que muda.

## motor-de-regras-da-cloudflare
- Cada tipo de regra tem a sua etapa, e a ordem das etapas é fixa.
- Redirecionar e bloquear encerram; os outros tipos se somam.
- Nas que se somam, a última que combina vence.
- As regras só valem para nomes na nuvem laranja.

## expressoes-de-regras-da-cloudflare
- Toda condição tem campo, operador e valor.
- As comparações diferenciam maiúsculas de minúsculas.
- wildcard usa asterisco e ignora maiúsculas.
- Expressão regular exige o plano Business ou Enterprise.

## redirecionamentos-na-cloudflare
- O navegador recebe o novo endereço e faz outro pedido.
- 301 é para sempre; 302 é por enquanto.
- 307 e 308 mantêm o método, como o POST.
- A primeira regra que combina decide.

## redirecionar-em-massa
- Uma lista guarda os pares; uma regra liga a lista.
- Lista e regra são da conta, e servem a vários domínios.
- São endereços exatos, sem asterisco.
- O plano grátis aceita 10 mil pares.

## reescrever-enderecos-na-cloudflare
- Reescrever não muda a barra de endereço.
- Dá para trocar o caminho e o que vem depois do "?".
- O nome do site não muda aqui; isso é com Origin Rules.
- As regras seguintes já enxergam o caminho novo.

## mudar-cabecalhos-na-cloudflare
- Na ida, você muda o que a origem recebe.
- Na volta, muda o que o visitante recebe.
- Os ajustes comuns já vêm prontos nos Managed Transforms.
- Mudar o Cache-Control da volta não muda o cache da borda.

## origin-rules
- Trocar a porta está em todos os planos.
- Trocar servidor, Host e SNI é só no Enterprise.
- O visitante continua em 443 e não vê a porta interna.
- Nos outros planos, um subdomínio ou um Worker faz o papel.

## configuration-rules
- O painel define o padrão; a regra define a exceção.
- Dá para mudar SSL, Polish, Rocket Loader, Under Attack e outros.
- Quando duas discordam, vale a última.
- Serve para testar um recurso em um pedaço do site.

## compressao-na-cloudflare
- Texto encolhe muito; foto e vídeo já vêm comprimidos.
- O navegador diz o que entende em Accept-Encoding.
- Gzip e Brotli já vêm ligados.
- Zstandard precisa de uma Compression Rule.

## paginas-de-erro-proprias
- Só existe nos planos pagos.
- Error Pages troca por tipo de erro; Custom Error Rules troca por filtro.
- A página fica guardada na borda e funciona com a origem caída.
- O código do erro deve continuar o mesmo.

## snippets-da-cloudflare
- É JavaScript que roda na borda quando um filtro combina.
- Começa no plano Pro e não custa à parte.
- Tem 5 ms, 2 MB de memória e 32 KB de código.
- Sem banco, sem segredo e sem registro; para isso, Workers.

## das-page-rules-para-as-regras-novas
- As Page Rules continuam funcionando.
- Uma Page Rule pode virar duas ou três regras novas.
- Antes a primeira vencia; agora, quase sempre, a última.
- Se as duas existirem, a regra nova ganha.

## observatory-da-cloudflare
- Teste sintético é um robô em condições fixas.
- RUM é a medida das pessoas de verdade.
- LCP, INP e CLS são as três notas principais.
- Olhe o valor de 75% das visitas, e não a média.

## http2-http3-e-0-rtt
- HTTP/2 manda muitos arquivos pela mesma conexão.
- HTTP/3 não trava tudo quando um pacote se perde.
- 0-RTT economiza uma viagem de quem já veio antes.
- 0-RTT permite repetição de pedidos; por isso vem desligado.

## early-hints
- 103 é uma resposta provisória, que vem antes da verdadeira.
- Ela traz cabeçalhos Link com arquivos para adiantar.
- A Cloudflare aprende os Link da sua página e os repete.
- Está em todos os planos e precisa ser ligado.

## speed-brain
- Ajuda da segunda página em diante, e não a primeira.
- Só busca páginas que podem ir para o cache.
- Funciona em navegadores baseados no Chromium.
- No plano grátis vem ligado.

## otimizar-fontes-na-cloudflare
- Google Fonts exige conversar com dois sites a mais.
- O Cloudflare Fonts troca isso por arquivos do seu domínio.
- O HTML é reescrito na borda; você não muda o código.
- Só funciona com a etiqueta link, e não com import no CSS.

## rocket-loader
- Adia todo o JavaScript para depois do desenho da página.
- Mantém a ordem dos scripts.
- Pode quebrar menus, pagamento e aplicativos.
- data-cfasync="false" tira um script da fila.

## argo-smart-routing
- O caminho mais curto no mapa nem sempre é o mais rápido.
- Ajuda o que não está no cache.
- Rende mais quando o visitante está longe da origem.
- É cobrado por dado que passa; ligue os avisos de gasto.

## smart-shield
- Junta camadas de cache e conexões reaproveitadas.
- A versão básica está em todos os planos, sem custo.
- Argo, Cache Reserve e outros entram nos pacotes maiores.
- Alivia a origem; não a esconde nem bloqueia ninguém.

## wordpress-com-apo
- Guarda o HTML do WordPress, e não só imagens.
- O plugin limpa sozinho a cada publicação.
- Quem está logado ou comprando não recebe cópia.
- US$ 5 por mês no Free; incluído do Pro para cima.

## zaraz
- Cada ferramenta de terceiro é código alheio rodando na sua página.
- O Zaraz troca muitos scripts por um pequeno.
- Um milhão de eventos por mês é grátis, por conta.
- Ferramenta nova pula o consentimento até você configurar.

## web-analytics-da-cloudflare
- É grátis e não usa cookies.
- Funciona até em site que não está na Cloudflare.
- Visita é uma chegada de fora; página vista é cada página aberta.
- Bloqueadores de anúncio escondem parte das pessoas.

## waf-da-cloudflare
- O WAF lê o endereço, os cabeçalhos e o corpo do pedido.
- São três camadas: suas regras, limite de pedidos e regras gerenciadas.
- A primeira que bloqueia encerra a conversa.
- Só protege o que passa pela nuvem laranja.

## regras-gerenciadas-do-waf
- O plano Free já vem com um conjunto pequeno ligado.
- Do Pro em diante há o conjunto da Cloudflare e o da OWASP.
- O da OWASP soma pontos; o da Cloudflare decide regra por regra.
- Comece observando e ajuste as exceções antes de apertar.

## regras-proprias-do-waf
- Regra própria é uma condição mais uma ação.
- Elas rodam de cima para baixo e o bloqueio encerra.
- Skip libera o pedido das camadas seguintes.
- Prefira o desafio ao bloqueio quando houver dúvida.

## limite-de-pedidos-na-cloudflare
- A regra tem cinco partes: onde, quem, quantos, em quanto tempo e por quanto tempo segura.
- No Free é uma regra, com janela de 10 segundos.
- A conta leva alguns segundos para fechar, e alguns pedidos passam.
- Meça o uso normal antes de escolher o número.

## listas-de-ip-na-cloudflare
- Mudou a lista, mudaram todas as regras que a usam.
- A lista vale para a conta, em todos os domínios.
- Aceita endereço sozinho ou faixa em CIDR.
- Listas prontas de IPs suspeitos são do Enterprise.

## desafios-da-cloudflare
- O desafio gerenciado decide sozinho se precisa de clique.
- Quem passa ganha o cookie cf_clearance por 30 minutos.
- Desafio em chamada de JavaScript quebra a tela.
- O cabeçalho cf-mitigated avisa que a resposta é um desafio.

## turnstile
- Substitui o captcha de letras tortas e semáforos.
- Funciona em qualquer site, mesmo fora da Cloudflare.
- É grátis até 20 widgets.
- Sem conferir no servidor, não protege nada.

## turnstile-no-front-e-no-back
- No HTML, um script e uma div com a sitekey.
- O token chega no campo cf-turnstile-response.
- No servidor, um POST para siteverify com a chave secreta.
- Há chaves de teste públicas para desenvolver.

## ver-o-que-foi-bloqueado
- Security Events mostra só o que alguma regra tocou.
- Security Analytics mostra o tráfego inteiro.
- O Ray ID leva direto ao caso de um cliente.
- Olhe por regra, por caminho e por país antes de mexer.

## falso-positivo-do-waf
- Todo filtro erra; o ajuste faz parte do trabalho.
- Ache a regra exata antes de mudar algo.
- Exceção boa tem caminho, método e regra definidos.
- Desligar o conjunto inteiro troca um incômodo por um risco.

## ddos-e-a-rede-da-cloudflare
- DDoS é gente demais de propósito, vinda de muitos lugares.
- A proteção é ligada em todos os planos e não cobra por volume.
- Anycast divide o ataque entre centenas de cidades.
- Só vale para o que passa pela Cloudflare.

## ajustar-protecao-ddos
- O padrão já é o mais sensível; quase ninguém precisa mexer.
- São quatro níveis, de High a Essentially Off.
- O ajuste muda sensibilidade e ação, por regra ou no conjunto.
- Baixe só a regra que errou, e só pelo tempo necessário.

## modo-sob-ataque
- Liga em segundos e vale para o domínio inteiro.
- Todo visitante vê uma tela de conferência.
- Quebra APIs, aplicativos e robôs de parceiros.
- É temporário: ligue, resolva e desligue.

## robos-bons-e-ruins
- O nome que o robô diz não prova nada.
- Robô verificado comprova quem é por IP, DNS ou assinatura.
- Free tem Bot Fight Mode; Pro e Business, a versão Super.
- Bot Fight Mode pode barrar a sua própria API.

## robos-de-ia-na-cloudflare
- Há três comportamentos: busca, agente e treino.
- Bloquear tudo também tira o site das respostas de IA.
- robots.txt pede; o bloqueio na borda obriga.
- O AI Crawl Control mostra quem lê e quem desobedece.

## senhas-vazadas-no-login
- Muita gente usa a mesma senha em vários sites.
- A detecção já vem ligada no plano Free.
- O aviso chega no cabeçalho Exposed-Credential-Check.
- A resposta certa é pedir a troca, e não acusar a pessoa.

## api-shield
- É um adicional pago do plano Enterprise.
- O mTLS com autoridade da Cloudflare é a parte aberta a todos.
- Descobrir as rotas é o primeiro passo de qualquer defesa.
- Boa parte dá para fazer no código, em qualquer plano.

## validar-pedidos-pelo-esquema
- O esquema diz quais rotas, campos e tipos existem.
- Recusar o desconhecido é mais seguro que caçar o ruim.
- Na borda, é recurso do API Shield, no Enterprise.
- No seu servidor ou num Worker, funciona em qualquer plano.

## proteger-scripts-da-pagina
- Script de terceiro enxerga tudo o que a pessoa digita.
- O monitor da Cloudflare lista os scripts vistos nas páginas.
- O CSP diz ao navegador de onde ele pode carregar.
- O SRI trava a versão exata de um arquivo.

## cabecalhos-de-seguranca-na-cloudflare
- São instruções para o navegador, e não para o servidor.
- A opção pronta da Cloudflare põe cinco de uma vez.
- Dois desses cinco já não têm utilidade hoje.
- O CSP precisa ser escrito para o seu site.

## security-center-da-cloudflare
- A varredura roda sozinha, a cada 7 dias no Free.
- Cada item diz o problema e leva ao lugar de corrigir.
- CNAME apontando para nada é o achado mais perigoso.
- Nem todo aviso serve para o seu caso.

## esconder-o-ip-da-origem
- WAF, limite e DDoS só valem para quem passa pela borda.
- O IP vaza por DNS antigo, e-mail, subdomínio cinza e certificado.
- Trocar o IP depois da mudança apaga o histórico útil.
- Esconder ajuda; trancar resolve.

## checklist-de-seguranca-na-cloudflare
- Primeiro a conta, depois o tráfego, depois as regras.
- A conta sem duas etapas anula todo o resto.
- Quase tudo desta lista está no plano Free, em dezembro de 2026.
- Revise a cada três meses, com data marcada.

## balanceamento-de-carga-na-cloudflare
- Endpoint é um servidor; pool é um grupo deles.
- O peso diz quanto cada servidor recebe.
- A afinidade mantém a pessoa sempre no mesmo servidor.
- É um adicional pago, a partir de 5 dólares por mês.

## verificacoes-de-saude-na-cloudflare
- Há dois tipos: o monitor do balanceador e o Health Check avulso.
- Uma falha só não condena; a repetição evita susto.
- A rota de saúde deve testar o que importa e ser rápida.
- O avulso existe do plano Pro em diante.

## failover-na-cloudflare
- A ordem dos pools é a ordem de quem assume.
- A troca começa quando o monitor condena o principal.
- Quando ele volta, o tráfego volta também.
- O reserva precisa de dados atuais e de teste.

## origem-mais-perto
- Existem cinco políticas globais.
- Distância no mapa e tempo de resposta nem sempre concordam.
- Failover e Random são as que vêm no adicional comum.
- Dados perto importam mais que programa perto.

## sala-de-espera
- Você define quantas pessoas cabem e quantas entram por minuto.
- Existe a partir do plano Business, com uma sala.
- Um cookie guarda o lugar na fila.
- A página de espera se atualiza a cada 20 segundos.

## always-online
- A cópia vem do Internet Archive, e não da Cloudflare.
- No Free, as páginas são copiadas a cada 30 dias.
- Só entra quando o servidor está inacessível.
- Compra, login e comentário não funcionam na cópia.

## erros-520-a-526
- 520 é resposta estranha; 521, conexão recusada; 522, sem resposta.
- 523 é rota perdida; 524, demora demais para responder.
- 525 e 526 são problemas de certificado.
- Teste o servidor direto antes de mexer na Cloudflare.

## erro-1000-da-cloudflare
- O número de quatro dígitos vem na página, e não no código HTTP.
- 1000 a 1016 costumam ser DNS ou acesso.
- 1006, 1015 e 1020 são regras de quem cuida do site.
- 1033 é túnel desligado; 1101 e 1102 são erros de Worker.

## spectrum-da-cloudflare
- O proxy comum entende só HTTP e HTTPS.
- O Spectrum repassa TCP e UDP sem abrir o conteúdo.
- Pro tem Minecraft e SSH; Business soma RDP.
- Porta e protocolo livres pedem Enterprise.

## cloudflare-tunnel
- A conexão nasce de dentro para fora.
- Nenhuma porta de entrada fica aberta no servidor.
- Funciona atrás de roteador, CGNAT e firewall.
- Está em todos os planos, inclusive o Free.

## publicar-localhost-com-tunnel
- Um comando só, sem conta e sem domínio.
- O endereço muda a cada vez e morre com o programa.
- Qualquer um com o link entra, a menos que você restrinja.
- Serve para teste, e não para produção.

## tunnel-com-nome-e-dominio
- O túnel tem um número de identificação que não muda.
- A configuração pode morar no painel ou num arquivo.
- As regras são lidas de cima para baixo.
- A última regra precisa aceitar tudo.

## cloudflared-como-servico
- Rodar no terminal morre junto com o terminal.
- O comando service install cria o serviço.
- O systemd religa o programa se ele cair.
- Atualizar reinicia; duas cópias evitam a pausa.

## tunnel-com-docker-compose
- O contêiner do site não publica porta nenhuma.
- O túnel chama o site pelo nome do serviço.
- Dentro do contêiner, localhost é o próprio contêiner.
- O token fica num arquivo .env fora do Git.

## tunnel-no-kubernetes
- O cloudflared é um Deployment com duas cópias.
- O token fica num Secret.
- O destino é o nome do Service.
- Não use escala automática no cloudflared.

## ssh-e-banco-pelo-tunnel
- SSH e banco não falam HTTP, então a visita também precisa do cloudflared.
- O login do Access vem antes da conexão.
- Para o banco, abre-se uma porta local no seu computador.
- Conexão longa pede rede privada, e não este jeito.

## varias-copias-do-tunnel
- Cópia é outro cloudflared com o mesmo token.
- Cabem até 25 cópias por túnel.
- A visita vai para a cópia mais próxima, sem divisão por igual.
- Cópia dá sobrevivência; balanceador dá controle.

## diagnosticar-o-tunnel
- 1033: o túnel não está ligado à Cloudflare.
- 502: o túnel está ligado, mas o serviço local não respondeu.
- Healthy fala da ligação com a borda, e não do seu site.
- Teste o serviço local na própria máquina do túnel.

## cloudflare-mesh
- Cada aparelho recebe um IP que começa com 100.96 ou perto disso.
- Qualquer lado pode começar a conversa.
- Um nó com rota alcança impressora e banco sem cliente instalado.
- Está em beta, com uso liberado também no plano gratuito.

## rede-privada-com-tunnel
- A rota diz: esta faixa de IPs fica atrás deste túnel.
- O cliente precisa parar de excluir essa faixa.
- Sem regra no Gateway, todos os inscritos alcançam a rede.
- Para rede nova, a documentação sugere o Mesh.

## workers-vpc
- O serviço continua sem endereço público.
- VPC Service aponta para um host e uma porta fixos.
- VPC Network dá acesso à rede inteira.
- Está em beta e sem custo próprio em dezembro de 2026.

## cloudflare-wan-e-magic-transit
- Os dois são do Enterprise.
- Cloudflare WAN liga escritórios e data centers entre si.
- Magic Transit protege um bloco de IPs públicos seu.
- Para poucas máquinas, Tunnel e Mesh bastam.

## zero-trust-com-a-cloudflare
- Estar na rede da empresa não dá direito a nada.
- Cada acesso confere pessoa, aparelho e regra.
- Access cuida de quem entra; Gateway cuida do que sai.
- O plano Free atende até 50 usuários.

## cloudflare-access
- O login acontece na borda, antes do seu servidor.
- Sem regra que permita, ninguém entra.
- O sistema protegido não precisa mudar.
- Feche o caminho direto até a origem, ou o login pode ser contornado.

## provedores-de-login-no-access
- O Access pergunta a outro serviço quem é a pessoa.
- Dá para ligar vários provedores ao mesmo tempo.
- O código por e-mail atende quem não tem conta na empresa.
- Quando a pessoa sai da empresa, corte no provedor e encerre a sessão.

## politicas-do-access
- Include é "ou": basta uma condição.
- Require é "e": precisa de todas.
- Exclude tira a pessoa daquela política, e outra ainda pode liberar.
- Bypass desliga a proteção e não deixa registro.

## service-tokens-do-access
- Um robô não consegue digitar senha nem ler e-mail.
- O token é um par: um número público e um segredo.
- A política precisa ser do tipo Service Auth.
- O segredo aparece uma vez só.

## conferir-o-jwt-do-access
- O Access manda o crachá em todo pedido aprovado.
- A assinatura prova que foi a Cloudflare que escreveu.
- O campo aud diz para qual sistema o crachá vale.
- Confiar só no e-mail do cabeçalho não protege nada.

## ssh-sem-porta-aberta
- A porta 22 pode ficar fechada para a internet.
- O login é o da empresa, com segundo fator.
- Certificados de vida curta aposentam a chave esquecida.
- Mantenha um caminho de emergência antes de fechar.

## trocar-a-vpn
- VPN entrega a rede; Access entrega um sistema.
- Sistemas que abrem no navegador são os primeiros a sair da VPN.
- O resto passa pelo cliente e por rotas privadas.
- As duas podem conviver durante a mudança.

## cliente-da-cloudflare-nos-computadores
- O nome atual é Cloudflare One Client; o antigo era WARP.
- Ele leva o tráfego e as perguntas de DNS do aparelho.
- O Split Tunnel escolhe o que fica fora.
- Sem regra de inscrição, ninguém entra no time.

## gateway-filtro-de-dns
- Toda visita começa por uma pergunta de DNS.
- O filtro responde "não" para nomes perigosos.
- É a proteção mais rápida de ligar: não exige programa.
- Ele vê o nome do site, e não a página.

## gateway-filtro-de-rede-e-http
- São três camadas: nome, conexão e conteúdo.
- A regra de rede controla porta, IP e protocolo.
- A regra HTTP vê o endereço completo e o arquivo.
- Ler HTTPS exige um certificado instalado em cada aparelho.

## saude-do-aparelho
- Senha certa num computador infectado ainda é perigo.
- A conferência olha disco, firewall, sistema e antivírus.
- Ela entra como condição nas políticas do Access e do Gateway.
- Comece medindo e só depois bloqueie.

## isolamento-de-navegador
- O código da página não roda no seu computador.
- A pessoa usa o navegador de sempre.
- Dá para proibir copiar, colar, baixar e digitar.
- É um adicional pago, fora do plano Free.

## dlp-da-cloudflare
- Procura padrões: cartão, documento, chave de API.
- Um bom detector faz a conta do dígito verificador.
- Depende da inspeção de HTTPS para ler o que sai.
- Comece registrando, e bloqueie depois.

## casb-da-cloudflare
- Lê as configurações e os arquivos dos serviços contratados.
- Conecta por API, sem mexer na navegação de ninguém.
- Acha link público, conta sem segundo fator e aplicativo esquecido.
- O Free liga até duas integrações.

## seguranca-de-email-da-cloudflare
- O golpe por e-mail costuma imitar alguém conhecido.
- Endereço quase igual é o sinal mais comum.
- A análise pode ser antes ou depois da entrega.
- É diferente do Email Routing, que só encaminha.

## controlar-ia-e-mcp-na-empresa
- MCP liga a IA às ferramentas da empresa.
- O portal dá um endereço só, com login.
- Cada grupo vê apenas as ferramentas liberadas.
- Descubra o que já é usado antes de proibir.

## o-que-e-um-worker
- Um Worker é uma função que recebe um pedido e devolve uma resposta.
- Roda na borda, no centro de dados perto de quem pediu.
- Você não escolhe máquina, região nem quantidade.
- O estado mora em outro lugar: banco, fila ou armazenamento.

## isolates-da-cloudflare
- Um isolate é uma caixa leve dentro de um processo já ligado.
- Criar um é muito mais rápido que ligar um contêiner.
- O mesmo isolate atende vários pedidos ao mesmo tempo.
- Nunca guarde dado de uma pessoa numa variável global.

## primeiro-worker
- São dois arquivos: o código e a configuração.
- O comando wrangler dev roda tudo no seu computador.
- Não precisa de conta para começar.
- Depois de publicar, o endereço é público.

## wrangler
- Instale no projeto, e não no computador inteiro.
- dev roda aqui; deploy publica.
- O modo de ensaio monta tudo e não envia nada.
- O comando cf é o caminho novo para projetos novos.

## wrangler-jsonc
- Três campos bastam: nome, código e data.
- A data congela o comportamento do motor.
- Tudo o que o Worker usa aparece neste arquivo.
- Segredo não entra aqui.

## rodar-worker-no-computador
- O motor é o mesmo; os bancos são imitações.
- Os dados ficam numa pasta e sobrevivem ao reinício.
- Dá para ligar um recurso de verdade, um por um.
- Tempo, memória e cidade não são iguais aos de produção.

## publicar-worker
- Cada publicação cria uma versão guardada.
- O ensaio mostra o pacote sem enviar.
- Dá para enviar sem pôr no ar.
- Voltar a versão não desfaz mudanças no banco.

## limites-e-preco-dos-workers
- Free: 100 mil pedidos por dia e 10 ms de processamento.
- Pago: US$ 5 por mês com 10 milhões de pedidos.
- Esperar o banco não conta; calcular conta.
- Pedidos de arquivos estáticos são grátis.

## request-e-response-em-workers
- São os mesmos objetos que o navegador usa.
- O corpo é lido uma vez só.
- Um objeto recebido não pode ser alterado; faça uma cópia.
- request.cf traz país, cidade e dados da conexão.

## rotas-em-workers
- Tudo chega na mesma função fetch.
- URLPattern compara o endereço com um modelo.
- Endereço errado é 404; método errado é 405.
- A partir de umas dez rotas, um framework ajuda.

## hono-em-workers
- Rotas, parâmetros e erros prontos.
- Middleware é o que roda antes e depois de cada rota.
- c.env traz os bindings do Worker.
- É pequeno e feito sobre os padrões da web.

## formularios-json-e-arquivos-em-workers
- O content-type diz como ler o corpo.
- Confira o tamanho antes de ler.
- O tipo que o navegador informa pode ser mentira.
- Arquivo vai para o R2, e não para o banco.

## cache-dentro-do-worker
- Workers Cache responde antes do seu código rodar.
- A Cache API é um cache que você controla linha por linha.
- O fetch com opções guarda o que veio de outro servidor.
- Nunca guarde a página de uma pessoa logada.

## bindings-dos-workers
- O binding é uma permissão com nome.
- Não há senha para vazar, porque não há senha.
- O Worker só alcança o que está ligado a ele.
- O nome do código e o nome do recurso são coisas diferentes.

## variaveis-e-segredos-em-workers
- vars são públicas para quem vê o projeto.
- Segredos são gravados com o comando secret put.
- No computador, os segredos ficam em .dev.vars, fora do Git.
- Declare os obrigatórios e descubra a falta cedo.

## nodejs-em-workers
- Worker não é Node, mas entende boa parte dele.
- Com data a partir de 4 de agosto de 2026, já vem ligado.
- O disco é uma imitação que vive na memória.
- Abrir outro programa não é possível.

## workers-em-python-e-rust
- Python roda interpretado, com pacotes como o FastAPI.
- Rust é compilado para WebAssembly antes de enviar.
- Os bindings são os mesmos das outras linguagens.
- JavaScript e TypeScript seguem sendo o caminho com mais exemplos.

## htmlrewriter
- Escolha os pedaços com seletores, como no CSS.
- A página é alterada enquanto passa.
- Texto pode chegar partido em vários pedaços.
- Use setInnerContent, que escapa o HTML.

## cron-em-workers
- Escreva o horário em cinco campos.
- O relógio é o UTC, três horas à frente de Brasília.
- Na Cloudflare, o dia 1 da semana é domingo.
- A tarefa precisa aguentar rodar duas vezes.

## service-bindings
- A chamada não sai para a internet nem tem custo extra de pedido.
- O Worker interno pode não ter endereço nenhum.
- As funções são chamadas direto, como num import.
- Separe quando houver motivo, e não por moda.

## websocket-em-workers
- A conexão fica aberta, e os dois lados falam quando querem.
- O WebSocketPair cria as duas pontas.
- Um Worker sozinho não enxerga as outras conexões.
- Sala de conversa pede Durable Objects.

## waituntil
- Sem ele, o trabalho que sobra pode ser cancelado.
- Há até 30 segundos depois da resposta.
- Não há nova tentativa se falhar.
- Trabalho que não pode se perder vai para uma fila.

## smart-placement
- Por padrão, o Worker roda perto da pessoa.
- Com muitas consultas, a distância até o banco pesa mais.
- O modo smart mede e escolhe sozinho.
- Arquivos estáticos continuam saindo de perto da pessoa.

## testar-workers-com-vitest
- O teste roda no motor dos Workers, e não no Node.
- Os bindings são de mentira e começam vazios.
- Teste pela porta da frente: um pedido, uma resposta.
- Rode antes de publicar, sempre.

## dominios-e-rotas-de-workers
- workers.dev é para testar.
- Custom Domain: o Worker é o site.
- Route: o Worker fica na frente do site.
- Ganha a rota mais específica.

## streaming-em-workers
- O primeiro pedaço chega antes de o último existir.
- Um arquivo de 5 GB passa por um Worker de 128 MB.
- Passar adiante sem ler é o caminho mais leve.
- Depois do primeiro byte, não dá mais para mudar o código.

## erros-comuns-em-workers
- 1101 é um erro no seu código.
- 1102 é limite de tempo ou de memória.
- A tela mostra pouco; o registro mostra a linha.
- Volte a versão primeiro e investigue depois.

## workers-ou-pages
- Projeto novo: Workers.
- Projeto antigo no Pages: continua funcionando, e a troca pode ser planejada.
- Entregar arquivos é de graça nos dois.
- O Workers tem tarefas com horário, filas, Durable Objects e contêineres.

## site-estatico-em-workers
- Uma pasta e um wrangler.jsonc: é o projeto inteiro.
- Sem código, não há pedido cobrado.
- O endereço perde o .html sozinho.
- A página 404 precisa ser ligada na configuração.

## react-vue-e-angular-em-workers
- O que vai ao ar é a pasta gerada pelo build.
- Sem o modo SPA, recarregar /carrinho dá 404.
- Com o modo SPA, um arquivo que falta pode voltar como HTML.
- Variável com prefixo VITE_ é pública.

## nextjs-na-cloudflare
- O caminho recomendado hoje é o vinext, ainda em beta.
- O OpenNext continua para quem já usa.
- Comece pelo comando de conferência.
- Site sem servidor pode ser exportado como arquivos.

## astro-nuxt-e-sveltekit-na-cloudflare
- Página pronta é arquivo: rápida e de graça.
- Página feita na hora é um pedido do Worker.
- O adaptador traduz o framework para o Workers.
- O Wrangler reconhece o projeto e instala a peça certa.

## front-e-api-no-mesmo-worker
- O arquivo atende primeiro; o código fica com o resto.
- Mesmo endereço quer dizer nada de CORS.
- run_worker_first inverte a ordem em caminhos escolhidos.
- O front e a API são publicados juntos, na mesma versão.

## deploy-pelo-git-na-cloudflare
- Um push na branch principal vira publicação.
- Montagem com erro não troca o site que está no ar.
- O nome no painel e no wrangler.jsonc precisa ser igual.
- Variável do build e variável do Worker são coisas separadas.

## preview-por-branch-na-cloudflare
- Um endereço por branch, sempre com a última versão.
- O preview não herda as variáveis nem os bancos de produção.
- Mesmo número de banco quer dizer mesmos dados.
- O endereço é público até você pôr uma porta.

## dominio-proprio-em-workers
- O domínio precisa estar ativo na sua conta.
- A Cloudflare cria o DNS e o certificado sozinha.
- Escolha um endereço principal e mande o outro para ele.
- Desligue o workers.dev quando o domínio estiver no ar.

## redirects-e-headers-em-workers
- _redirects manda endereço antigo para o novo.
- _headers cola instruções em cada arquivo entregue.
- Regras que se repetem somam os valores, e isso confunde o cache.
- Nenhum dos dois vale para resposta feita pelo seu código.

## migrar-do-pages-para-workers
- A pasta do site vai igual; o arquivo de configuração muda.
- Um comando transforma a pasta functions em Worker.
- O middleware deixa de ver os arquivos, até você pedir.
- O domínio é a última coisa a trocar.

## migrar-da-vercel-ou-netlify-para-cloudflare
- Comece pela lista do que o projeto usa hoje.
- Site de arquivos muda em minutos; app com servidor pede testes.
- Regras do vercel.json viram _redirects e _headers.
- O site antigo fica no ar até o fim.

## armazenamento-na-cloudflare
- Arquivo vai para o R2.
- Tabela com relações vai para o D1.
- Texto lido o tempo todo e mudado raramente vai para o KV.
- Disputa por uma coisa só pede Durable Object.

## workers-kv
- Guarda por nome e busca por nome.
- Feito para ler muito e gravar pouco.
- Não faz busca por conteúdo.
- Uma mudança demora a aparecer em outros lugares.

## expiracao-e-metadados-no-kv
- expirationTtl conta em segundos, e o mínimo é 60.
- O metadado viaja com o nome e poupa leituras.
- A lista vem em ordem alfabética, até 1.000 por vez.
- Para mais de 1.000, continue com o cursor.

## consistencia-eventual-no-kv
- Quem gravou costuma ver na hora; os outros, não.
- A espera típica vai até 60 segundos e pode passar disso.
- A resposta "não existe" também fica guardada.
- Use nomes novos para dados novos.

## d1-sql-na-borda
- É o SQLite, cuidado pela Cloudflare.
- Use prepare e bind; nunca cole texto no SQL.
- batch grava tudo ou nada.
- A conta é por linha lida e gravada.

## migracoes-no-d1
- Um arquivo por mudança, com número na frente.
- O banco lembra quais já rodaram.
- Nunca edite um arquivo que já foi aplicado.
- Primeiro acrescente, depois troque o código, por último remova.

## indices-no-d1
- O D1 cobra o que leu, e não o que devolveu.
- SCAN lê tudo; SEARCH vai direto.
- Índice de duas colunas respeita a ordem delas.
- Cada índice encarece a gravação.

## replicas-de-leitura-no-d1
- A gravação vai sempre para o banco principal.
- A réplica pode estar alguns instantes atrás.
- O marcador garante que você vê o que acabou de gravar.
- Sem withSession, as réplicas ficam paradas.

## time-travel-no-d1
- Está sempre ligado e não custa a mais.
- Volta 7 dias no plano grátis e 30 no pago.
- Volta o banco inteiro, e não uma tabela.
- A volta também pode ser desfeita.

## drizzle-e-prisma-com-d1
- O ORM troca texto SQL por funções com nomes.
- O desenho das tabelas mora no código.
- Drizzle fica perto do SQL e pesa pouco.
- Prisma traz mais ferramentas e pede um adaptador.

## r2-da-cloudflare
- Guarda arquivos inteiros, com um nome para cada um.
- Baixar não tem taxa de transferência.
- Escrever custa mais que ler.
- O balde nasce fechado.

## enviar-e-baixar-no-r2
- Confira tamanho e tipo antes de guardar.
- O nome do arquivo é seu, e não de quem enviou.
- Passe o corpo adiante, sem carregar na memória.
- writeHttpMetadata devolve o tipo certo.

## url-assinada-no-r2
- O arquivo não passa pelo seu código.
- A assinatura vale para uma ação, um nome e um prazo.
- Mudar qualquer letra invalida o endereço.
- Quem tem o link, tem o acesso.

## envio-em-partes-no-r2
- Cada parte tem número e etiqueta.
- Todas têm o mesmo tamanho, menos a última.
- O mínimo é 5 MiB por parte.
- Sem o "terminei", o arquivo não existe.

## arquivos-publicos-no-r2
- O balde nasce fechado.
- Domínio próprio traz cache, regras e proteção.
- r2.dev é para teste e tem limite de velocidade.
- Público quer dizer o balde inteiro.

## ciclo-de-vida-no-r2
- Regra de vida: apagar ou mudar de classe, por idade e prefixo.
- Acesso raro é mais barato para guardar e mais caro para ler.
- A trava impede apagar antes do prazo.
- A limpeza pode demorar até um dia.

## eventos-do-r2
- O R2 não chama o Worker: ele põe um bilhete na fila.
- O bilhete traz o nome, e não o arquivo.
- O mesmo bilhete pode chegar duas vezes.
- Cuidado para não gravar onde você escuta.

## migrar-do-s3-para-o-r2
- Super Slurper copia tudo de uma vez.
- Sippy copia na primeira vez em que alguém pede.
- O código troca endereço, região e chaves.
- Confira antes de apagar a origem.

## hyperdrive
- Abrir conexão custa várias viagens; o Hyperdrive as poupa.
- Ele guarda conexões prontas para muitos Workers.
- Leituras iguais podem vir do cache.
- Está incluído nos planos grátis e pago.

## postgres-com-workers
- No computador, o Worker fala direto com o banco.
- A senha fica numa variável de ambiente, fora do Git.
- Um cliente por pedido, e nunca global.
- No ar, crie um usuário só para o Worker.

## analytics-engine
- Anotar não atrasa a resposta.
- Texto vai em blobs, número vai em doubles.
- Os dados ficam três meses.
- Com muito volume, o resultado é uma amostra bem calculada.

## basin-da-cloudflare
- Pipelines recebe, limpa e grava.
- Catalog organiza os arquivos como tabelas.
- SQL faz as perguntas.
- Os dados ficam no seu R2, num formato aberto.

## durable-objects
- Um nome leva sempre ao mesmo objeto.
- Ele atende um passo de cada vez.
- Tem disco próprio, que ninguém mais lê.
- Parado, ele dorme e não cobra tempo.

## sqlite-no-durable-object
- O banco mora junto do código: a consulta não espera a rede.
- Cada objeto tem o seu, e um não vê o outro.
- As gravações de um método entram todas ou nenhuma.
- Dá para voltar no tempo até 30 dias.

## chat-com-durable-objects
- Uma sala, um objeto.
- acceptWebSocket deixa o objeto dormir com as conexões abertas.
- O histórico fica no SQLite.
- Quem reconecta recebe o que perdeu.

## alarmes-em-durable-objects
- Cada objeto tem um alarme por vez.
- Marcar de novo troca o anterior.
- O alarme pode tocar mais de uma vez.
- Vários prazos: guarde a lista e marque o mais próximo.

## contador-com-durable-objects
- Um objeto por chave conta sem erro.
- O balde de fichas aceita pequenas rajadas.
- Contador muito disputado se divide em partes.
- Contra robôs, use a regra do WAF antes.

## quando-nao-usar-durable-objects
- Uma fila só tem um ritmo só.
- Leitura de todos pede cache, e não objeto.
- Quem está longe paga a distância.
- Overloaded não se resolve tentando de novo.

## cloudflare-queues
- Quem pede não espera o trabalho terminar.
- A mensagem fica guardada até alguém confirmar.
- A entrega é de pelo menos uma vez.
- A ordem não é garantida.

## lotes-e-fila-de-erros-no-queues
- O lote fecha por quantidade ou por tempo.
- Confirme uma a uma, e só as ruins voltam.
- Espere cada vez mais entre as tentativas.
- Sem fila de erros, a mensagem é apagada.

## cloudflare-workflows
- O resultado de cada passo é guardado.
- Falhou no meio? Continua do passo que falhou.
- Dormir dias não gasta processador.
- Um passo pode rodar mais de uma vez.

## esperar-evento-no-workflows
- waitForEvent pausa até chegar o evento certo.
- O tipo do evento precisa ser igual nos dois lados.
- Sem resposta no prazo, vem um erro que você trata.
- Confira quem enviou antes de repassar.

## fila-workflow-ou-durable-object
- Tarefa solta: fila.
- História com passos: Workflow.
- Coisa que várias pessoas disputam: Durable Object.
- Eles trabalham juntos com frequência.

## containers-na-cloudflare
- Serve para o que não roda num Worker.
- Cada contêiner tem um Durable Object que o liga e desliga.
- Parado, ele não cobra.
- O disco zera quando ele para.

## container-ou-worker
- Worker: liga em milissegundos e roda perto de todos.
- Container: roda qualquer programa Linux.
- A memória do Worker é de 128 MB.
- Dá para usar os dois no mesmo projeto.

## sandboxes-da-cloudflare
- Trate todo código de fora como hostil.
- Corte a internet, e abra só o necessário.
- Segredo nunca entra no cercado.
- Um cercado por pessoa.

## browser-run
- Abre a página de verdade, com JavaScript.
- Ações rápidas: um pedido, um resultado.
- Sessões: você controla cada clique.
- Paga-se por hora de navegador.

## email-service-da-cloudflare
- Receber e encaminhar é grátis.
- Enviar para qualquer pessoa pede o plano pago.
- É para avisos, e não para propaganda.
- Não é uma caixa postal: não guarda mensagens.

## flagship-da-cloudflare
- A chave muda sem novo deploy.
- Regras dizem quem vê o quê.
- A mesma pessoa vê sempre a mesma versão.
- Apague a chave quando a novidade virar rotina.

## workers-ai
- Mais de 50 modelos abertos, chamados pelo nome.
- Paga-se pelo que usar, em Neurons.
- Há uma cota grátis todo dia.
- O modelo pode errar com toda a confiança.

## texto-com-streaming-no-workers-ai
- Com stream ligado, o texto vem em pedacinhos.
- O Worker só repassa, sem juntar.
- Um pedacinho pode chegar cortado ao meio.
- Cancelar no navegador deve parar a conta.

## imagem-audio-e-traducao-no-workers-ai
- Áudio vira texto por minuto.
- Imagem é cobrada por tamanho e passos.
- Tradução é cobrada pelo texto.
- Resultado pronto se guarda no R2.

## escolher-modelo-no-workers-ai
- O menor que acerta é o melhor.
- Um teste de vinte exemplos vale mais que uma tabela.
- Saída custa mais que entrada.
- Para escolher entre opções, há modelos próprios.

## ai-gateway-da-cloudflare
- Todas as chamadas passam por um lugar só.
- Pergunta idêntica pode vir do cache.
- Limites por quantidade e por dinheiro.
- O registro guarda o que as pessoas escreveram: cuide dele.

## trocar-de-provedor-no-ai-gateway
- O código conhece um apelido, e não um modelo.
- Se um falha, o próximo da lista responde.
- Trocar de modelo pede um novo teste.
- As chaves ficam no gateway, e não no código.

## embeddings-e-vectorize
- Um embedding é uma lista de números que representa o sentido.
- Perto no mapa quer dizer parecido.
- Pergunta e textos precisam do mesmo modelo.
- Vectorize guarda os números; o texto fica no banco.

## rag-com-ai-search
- RAG é buscar antes de escrever.
- O AI Search cuida da busca inteira.
- Se não achou, a resposta certa é "não sei".
- Mostre de onde veio cada resposta.

## agents-sdk-da-cloudflare
- Cada agente é um Durable Object.
- setState guarda e avisa quem está conectado.
- schedule marca uma tarefa para depois.
- O modelo sugere, e o seu código executa.

## aprovacao-humana-em-agentes-na-cloudflare
- Separe ferramentas que leem das que mudam.
- A que muda para e espera uma pessoa.
- Mostre exatamente o que será feito.
- O pedido de aprovação tem prazo.

## servidor-mcp-na-cloudflare
- MCP é a tomada padrão entre assistentes e ferramentas.
- Um Worker atende em /mcp.
- A descrição da ferramenta é o que o modelo lê.
- Sem login, qualquer um usa.

## proteger-aplicacao-de-ia-na-cloudflare
- Trate o modelo como alguém de fora.
- O estrago máximo depende das ferramentas que você deu.
- Limite gasto por pessoa.
- Confira a saída antes de usar.

## cloudflare-images
- O Images encolhe, corta e troca o formato de fotos.
- As fotos podem morar no R2, no seu site ou no próprio Images.
- Você paga por transformação diferente, e não por visita.
- No Worker, o binding faz a conta com os bytes da foto.
- Guarde o resultado no cache.

## transformar-imagens-pela-url
- O ajuste vai entre `/cdn-cgi/image/` e o endereço da foto.
- `format=auto` escolhe o formato que o navegador entende.
- Fotos de outros sites só entram com permissão.
- Poucos tamanhos fixos evitam conta alta e cache vazio.

## cloudflare-stream
- O Stream guarda, converte e entrega vídeo.
- O vídeo vai em pedaços, em várias qualidades.
- A conta é por minuto guardado e por minuto assistido.
- Acima de 200 MB, o envio precisa ser retomável.

## transmissao-ao-vivo-na-cloudflare
- Uma entrada ao vivo tem endereço e chave secreta.
- Quem assiste vê com alguns segundos de atraso.
- A gravação sai sozinha, se você deixar ligada.
- Quadro-chave de 4 em 4 segundos evita travadas.

## video-privado-no-stream
- De fábrica, quem tem o código do vídeo assiste.
- Com `requireSignedURLs`, só entra quem tem um passe.
- O passe é assinado, tem prazo e pode ter regra de país.
- Quem confere o login é o seu servidor, antes de assinar.

## cloudflare-realtime
- RealtimeKit traz a sala de reunião pronta.
- O SFU recebe cada câmera uma vez e repassa.
- O TURN é o desvio para redes que bloqueiam.
- Público que só assiste fica melhor no Stream Live.

## analytics-do-site-na-cloudflare
- O painel conta o que passou pela rede, robôs incluídos.
- Pedido não é visita: uma página gera dezenas de pedidos.
- Os números nunca batem com os do Google Analytics.
- Olhe a tendência e a proporção, antes do total.

## logs-de-workers
- `observability.enabled` liga e guarda os logs.
- Escreva um objeto, e não uma frase.
- Um código por pedido junta as linhas da mesma história.
- Senha, token e dado pessoal nunca entram no log.

## wrangler-tail
- `wrangler tail` mostra o que acontece agora, e não guarda nada.
- Filtre por erro, método, texto ou pelo seu próprio IP.
- Até dez pessoas podem olhar ao mesmo tempo.
- Um Tail Worker recebe os mesmos eventos em código.

## traces-em-workers
- Um trace é o pedido inteiro; um span é uma etapa.
- Buscas, KV, D1 e R2 aparecem sem mudar o código.
- Etapas em fila que não dependem uma da outra são tempo perdido.
- `tracing.enterSpan` dá nome às suas etapas.

## opentelemetry-na-cloudflare
- OpenTelemetry é um formato aberto, aceito por muitas ferramentas.
- O destino é criado no painel; o Worker cita o nome.
- `persist: false` evita guardar e pagar duas vezes.
- O traço não continua sozinho em serviços fora da Cloudflare.

## logpush
- O Logpush entrega registros em lotes; ele não guarda nem busca.
- Escolha os campos: menos campos, menos conta e menos risco.
- O que falhou não volta. Crie um aviso de saúde.
- Para o R2 custa menos que para fora.

## graphql-da-cloudflare
- Um endereço só; você descreve os campos que quer.
- O nome com `Adaptive` avisa: os dados podem ser amostra.
- Use um token que só lê analytics.
- O painel usa a mesma API: dá para copiar a pergunta dele.

## avisos-da-cloudflare
- Notificações prontas cobrem ataque, certificado, gasto e saúde.
- Monitores são seus: uma pergunta, um limite, um aviso.
- O webhook traz uma senha no cabeçalho; confira sempre.
- Aviso que toca à toa acaba ignorado.

## cloudflare-radar
- O Radar é público e gratuito.
- Mostra tendências por país e por operadora.
- O URL Scanner abre um link suspeito no lugar do seu navegador.
- Os números são proporções, e não a contagem de pessoas.

## ray-id
- Cada pedido recebe um Ray ID, no cabeçalho `cf-ray`.
- As três letras do fim indicam o ponto da rede.
- Registre o código no log do seu servidor.
- Com ele, uma reclamação vira uma busca.

## api-da-cloudflare
- Um endereço base, um token e respostas sempre no mesmo formato.
- Olhe `success` e `errors`, e não só o código HTTP.
- Listas vêm em páginas; percorra até a última.
- São 1.200 pedidos a cada cinco minutos por usuário.

## tokens-de-api-da-cloudflare
- Um token por tarefa, com só a permissão daquela tarefa.
- A Global API Key pode tudo; não use em script.
- Limite por prazo e por endereço IP.
- Vazou? Troque primeiro, investigue depois.

## terraform-com-cloudflare
- O arquivo diz como deve ficar; o Terraform descobre o que falta.
- `plan` mostra a mudança antes de acontecer.
- Quem mexe no painel cria diferença, e o próximo `apply` desfaz.
- O provedor atual é o v5; exemplos antigos usam outros nomes.

## pulumi-com-cloudflare
- Você descreve o resultado em JavaScript, Python ou Go.
- Laços e funções evitam copiar e colar.
- Dá para testar a infraestrutura sem criar nada.
- Escolha uma ferramenta por recurso, nunca duas.

## cli-da-cloudflare
- `cf` cobre a API pública inteira; o Wrangler cuida de Workers.
- Projeto novo: `cf`. Projeto com Wrangler: continue com ele.
- `--dry-run` mostra o pedido sem enviar.
- A saída é JSON, pronta para outro programa.

## importar-cloudflare-para-codigo
- Importar não altera o que está no ar.
- O plano certo diz: importar tudo, criar zero, mudar zero, destruir zero.
- O `cf-terraforming` escreve os arquivos por você.
- Depois de importar, o painel vira só leitura.

## workers-com-github-actions
- Teste em todo pull request; publique só na `main`.
- O token fica em Secrets, com poder de publicar e nada mais.
- `wrangler deploy --dry-run` monta tudo sem enviar.
- Dois deploys ao mesmo tempo dão confusão; use fila.

## ambientes-em-workers
- Cada ambiente vira um Worker separado, com outro nome.
- Bancos e variáveis não passam de um ambiente para o outro.
- Teste nunca usa o banco de produção.
- Para uma cópia por branch, use Previews.

## versoes-e-publicacao-gradual-em-workers
- Enviar uma versão e publicá-la são passos separados.
- Dá para dividir o tráfego entre duas versões.
- Sem uma chave, a mesma pessoa pode cair nas duas.
- Compare a taxa de erro antes de aumentar a parte.

## voltar-atras-em-workers
- Volte primeiro, investigue depois.
- O rollback devolve código e configuração, e não dados.
- Mudança de banco vai em etapas que o código antigo aguenta.
- Treine a volta num dia calmo.

## secrets-store
- O segredo é da conta, e os Workers só apontam para ele.
- No código, a leitura é `await env.NOME.get()`.
- Quem publica não precisa ver o valor.
- Estava em beta aberto em dezembro de 2026.

## membros-e-permissoes-na-cloudflare
- Nunca divida a senha; convide cada pessoa.
- Papel é o que pode fazer; escopo é onde.
- Dois Super Administrators, nem um a mais.
- Alguém saiu? Remova no mesmo dia e revise os tokens.

## auditoria-na-cloudflare
- Painel, API e robôs: tudo aparece no mesmo registro.
- A guarda é de 18 meses, sem precisar ligar nada.
- Num problema, comece pela pergunta "o que mudou hoje?".
- Ação com token mostra o nome do token.

## varias-contas-e-dominios-na-cloudflare
- Conta separa dono, cobrança e membros; domínio separa sites.
- Domínio de cliente fica na conta do cliente.
- Mudar um domínio de conta exige trocar os nameservers.
- Copie DNS e regras antes de mexer.

## controlar-gastos-na-cloudflare
- Plano fixo não surpreende; uso medido sim.
- Aviso de orçamento manda e-mail e deixa tudo rodando.
- Limite de gasto bloqueia o produto e pode parar o site.
- A maioria dos sustos vem de laço, robô ou falta de cache.

## workers-for-platforms
- Serve para quem oferece programação dentro do próprio produto.
- Um Worker seu recebe tudo e escolhe o do cliente.
- Cada cliente tem limite de CPU e de chamadas.
- Para um site só, é ferramenta demais.

## lgpd-na-cloudflare
- Você decide para que o dado serve; a Cloudflare trata por sua ordem.
- IP, logs e cookies entram no inventário.
- Guardar menos resolve mais do que escolher o país.
- Isto é um guia técnico; a decisão jurídica é de um advogado.

## vps-atras-da-cloudflare
- Certificado no servidor primeiro, nuvem laranja depois.
- Feche o firewall para todos, menos a Cloudflare.
- Leia o IP do visitante só quando o pedido veio dela.
- Confira por dois caminhos: pela frente e pelos fundos.

## api-com-cache-na-cloudflare
- JSON não entra no cache sozinho; você precisa pedir.
- Só guarde o que é igual para todos.
- Arrume a chave: ordem dos parâmetros não pode criar cópias.
- Troque a versão na chave para invalidar tudo de uma vez.

## wordpress-com-cloudflare
- Full (strict) desde o começo evita o laço.
- O WordPress precisa saber que o visitante usa HTTPS.
- Guarde páginas públicas; pule login, admin e carrinho.
- A tela de login pede uma proteção só dela.

## loja-em-promocao-na-cloudflare
- Quase todo o tráfego é olhar; pouco é comprar.
- Cache resolve o olhar; fila protege o comprar.
- O estoque se decide no banco, num comando só.
- Congele mudanças na véspera e ensaie a volta.

## encurtador-de-links-na-cloudflare
- O KV responde rápido o que quase nunca muda.
- Use 302, para poder contar e trocar o destino.
- Criar link exige chave; abrir link é de todos.
- Recuse destinos que não sejam https.

## fotos-com-r2-e-images
- Confira os primeiros bytes; o nome do arquivo mente.
- Guarde a original fechada no R2.
- Ofereça poucos tamanhos, com nome, e nunca qualquer número.
- A cópia pequena vai para o cache por um ano.

## painel-interno-com-access-e-tunnel
- Crie a regra de acesso antes de publicar o endereço.
- O painel não abre porta: quem fala com ele é o túnel.
- O Access diz quem é; o painel decide o que pode.
- Teste com alguém de fora da empresa.

## site-caiu-na-cloudflare
- Pergunte primeiro: caiu para todos ou só para mim?
- Teste a frente e a origem em separado.
- Volte a última mudança antes de investigar.
- Pausar a Cloudflare expõe o servidor; é o último recurso.

## sair-da-cloudflare
- Liste o que a Cloudflare faz hoje; isso vai fazer falta.
- Desligue o DNSSEC antes e espere.
- Troque os nameservers e só apague dias depois.
- Remover o domínio cancela assinaturas sem devolver dinheiro.

## glossario-da-cloudflare
- Borda é o computador da Cloudflare; origem é o seu.
- Zona é o seu domínio, com tudo o que foi configurado nele.
- Binding é a ligação pronta entre um Worker e outro serviço.
- A mesma palavra muda de sentido entre cache, DNS e Workers.

## cheat-sheet-do-wrangler
- Em dados, o padrão é o banco local; --remote mexe no de verdade.
- deploy --dry-run monta e não publica.
- tail mostra ao vivo; rollback volta a versão.
- Segredo entra por secret put, nunca pelo arquivo.

## cheat-sheet-de-dns-e-ssl-na-cloudflare
- Site na laranja; e-mail, SSH e FTP na cinza.
- O modo certo quase sempre é Full (strict).
- dig mostra o DNS; openssl mostra o certificado.
- O certificado grátis cobre um nível de subdomínio.

## cheat-sheet-de-cache-na-cloudflare
- HTML e JSON não entram no cache sozinhos.
- Nome com hash pode durar um ano.
- Set-Cookie e private impedem a cópia.
- Teste duas vezes: o primeiro pedido é sempre MISS.

## cheat-sheet-de-regras-na-cloudflare
- Redirecionamento age primeiro; WAF, antes do cache.
- Junte or entre parênteses quando houver and.
- Texto em regra diferencia maiúscula; use lower().
- Comece com Log ou com desafio, antes de bloquear.

## cheat-sheet-de-armazenamento-na-cloudflare
- KV lê rápido e demora a espalhar.
- D1 é SQL, com bind em todo valor de fora.
- R2 é para arquivo, sem cobrança de saída.
- Durable Object decide um por vez.

## tabela-de-erros-da-cloudflare
- 52x: a borda está bem, o seu servidor não.
- 1xxx: a própria Cloudflare parou o pedido.
- 11xx: o problema está no Worker.
- Anote o Ray ID e a hora antes de fechar a página.

## limites-e-precos-da-cloudflare
- O plano do domínio e o plano dos Workers são contas separadas.
- No grátis dos Workers o limite é por dia; no pago, por mês.
- No grátis, passar do limite para; no pago, cobra.
- Confira a página oficial antes de decidir.

## ingressos-na-borda
- Duas pessoas nunca ficam com o mesmo assento.
- Quem não paga em dez minutos devolve o lugar sozinho.
- Uma fila de entrada protege o sistema na hora da abertura.
- Tudo roda no seu computador, sem conta.

## ingressos-arquitetura
- Regra de negócio não importa banco, HTTP nem Cloudflare.
- O caso de uso conta a história e recebe as ferramentas prontas.
- Só um arquivo sabe qual ferramenta ocupa cada papel.
- Um programa pequeno impede que a fronteira se desmanche.

## ingressos-api-com-d1
- O banco também tem regras: CHECK, UNIQUE e chave estrangeira.
- Preço é inteiro, em centavos.
- Uma consulta com JOIN no lugar de uma por evento.
- Lista e mapa são iguais para todos e podem ir ao cache.

## ingressos-lugar-unico-com-durable-objects
- Um objeto por sessão, com o nome da sessão.
- Os pedidos entram em fila sozinhos; não há trava para esquecer.
- O disco grava primeiro; a memória acompanha.
- O alarme faz a faxina, mas a regra não depende dele.

## ingressos-pagamento-com-queues-e-workflows
- O Workflow lembra onde parou, mesmo se a máquina cair.
- O aviso de pagamento só vale com assinatura e hora recentes.
- A reserva dura mais que o prazo do PIX, de propósito.
- Pagou tarde? O dinheiro volta sozinho.

## ingressos-robos-e-sala-de-espera
- Cada pessoa recebe a hora de entrar, assinada num cookie.
- A porta guarda um número só, por mais gente que chegue.
- Turnstile antes do lugar na fila, e não depois.
- Limite por pessoa segura quem tenta mil compras.

## ingressos-desempenho
- Meça antes; a intuição erra o lugar.
- Contar viagens vale mais que contar milissegundos no seu computador.
- Um segundo de cache tira quase toda a carga do objeto.
- Grave só o que mudou, e não o mapa inteiro.

## ingressos-testes-e-entrega
- Regra pura se testa em milésimos e sem Cloudflare.
- A corrida e o prazo se testam no motor de verdade.
- Migração do banco sobe antes do código.
- Voltar o código não volta o banco.
