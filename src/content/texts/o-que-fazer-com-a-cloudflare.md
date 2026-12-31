> [!definicao]
>
> A Cloudflare tem dezenas de produtos, e todos rodam na mesma rede. Dá para reuni-los em quatro grupos: **proteger e acelerar sites**, **criar programas**, **conectar empresas** e **cuidar de redes**.

> [!analogia] O parque de diversões
>
> O mapa da entrada assusta: quarenta atrações. Aí você nota que são **quatro áreas**, e que o ingresso básico já dá direito à roda-gigante. Ninguém faz tudo no primeiro dia.

```animacao
mapa-do-parque-cloudflare
```

## Grupo 1: o seu site

| Produto | Em uma frase |
| --- | --- |
| [DNS](/conceitos/dns-com-a-cloudflare) | Diz ao mundo onde o site mora |
| [SSL/TLS](/conceitos/https-em-duas-viagens) | Coloca o cadeado |
| [Cache](/conceitos/o-que-e-cdn) | Guarda cópias perto das pessoas |
| [Regras](/conceitos/motor-de-regras-da-cloudflare) | Redireciona e ajusta sem mexer no servidor |
| [WAF](/conceitos/waf-da-cloudflare) | Barra pedidos com cara de ataque |
| [Turnstile](/conceitos/turnstile) | Separa gente de robô, sem quebra-cabeça |

## Grupo 2: criar programas

| Produto | Em uma frase |
| --- | --- |
| [Workers](/conceitos/o-que-e-um-worker) | Seu código rodando na rede, sem servidor para cuidar |
| [KV](/conceitos/workers-kv) | Um armário de chave e valor |
| [D1](/conceitos/d1-sql-na-borda) | Banco de dados SQL |
| [R2](/conceitos/r2-da-cloudflare) | Depósito de arquivos |
| [Durable Objects](/conceitos/durable-objects) | Um pedacinho de programa com memória própria |
| [Queues](/conceitos/cloudflare-queues) | Fila de tarefas |
| [Workers AI](/conceitos/workers-ai) | Modelos de inteligência artificial prontos |

Você talvez encontre tutoriais com **Pages**, o produto antigo para sites. Ele ainda funciona. A documentação de hoje indica **Workers** para projetos novos, e há um artigo sobre [a diferença entre os dois](/conceitos/workers-ou-pages).

## Grupo 3: a empresa por dentro

| Produto | Em uma frase |
| --- | --- |
| [Tunnel](/conceitos/cloudflare-tunnel) | Publica um sistema sem abrir porta no roteador |
| [Access](/conceitos/cloudflare-access) | Pede login antes de mostrar o sistema interno |
| [Gateway](/conceitos/gateway-filtro-de-dns) | Filtra os sites que os computadores da empresa abrem |

O apelido desse grupo é *Zero Trust*, "confiança zero": ninguém entra só por estar na rede do escritório.

## Grupo 4: redes inteiras

[Magic Transit](/conceitos/cloudflare-wan-e-magic-transit) e parentes protegem a rede de um provedor ou de um banco. É assunto de contrato grande. Você pode ignorar por enquanto.

## Por onde começar

```ramos
Qual é o seu caso?
Já tenho um site no ar -> DNS, SSL/TLS e Cache, nesta ordem
Vou criar um site agora -> Workers
Preciso mostrar algo do meu computador -> Tunnel
Estou sofrendo ataque -> Segurança do site
```

Esta trilha segue a ordem do primeiro caso, porque cada assunto apoia o próximo.

> [!sim] Um produto por vez
>
> Ligue, veja o efeito, anote. Só então ligue o próximo. Quando algo quebrar, você saberá o que foi.

> [!nao] Ligar todos os botões no primeiro dia
>
> Vários deles mudam a página. Com dez mudanças juntas, descobrir a culpada leva uma tarde.

> [!atencao] Os nomes mudam
>
> Produtos trocam de nome e de lugar com frequência. Se um tutorial cita uma tela que não existe mais, procure o assunto em `developers.cloudflare.com`: a documentação costuma dizer qual é o nome novo.
