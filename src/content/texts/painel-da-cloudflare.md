> [!definicao]
>
> O **painel** (*dashboard*) é o site `dash.cloudflare.com`, onde você configura tudo. Ele tem dois níveis: o da **conta**, que vale para tudo, e o do **domínio**, que vale para um endereço.

> [!analogia] O shopping e a loja
>
> No térreo ficam a administração, o estacionamento e as contas do prédio. Subindo a escada rolante, você entra em **uma loja**: lá estão a vitrine e o caixa dela. Quem procura o caixa da loja no térreo anda em círculos.

```animacao
shopping-e-loja-cloudflare
```

## Primeiro andar: a conta

| Onde | Para quê |
| --- | --- |
| **Domains** | A lista dos seus domínios. Aqui se adiciona um novo |
| **Workers & Pages** | Os seus programas |
| **R2**, **D1**, **KV** | Arquivos e bancos |
| **Bulk Redirects** | Listas de redirecionamento que valem para vários domínios |
| **Notifications** | Avisos por e-mail |
| **Manage Account** | Membros, cobrança, registro de mudanças |

## Segundo andar: o domínio

Clique em um domínio e o menu muda:

| Onde | O que você faz lá |
| --- | --- |
| **Overview** | Vê se está ativo e quais são os nameservers |
| **DNS** | Cria registros e escolhe a [nuvem](/conceitos/nuvem-laranja-e-nuvem-cinza) |
| **SSL/TLS** | Escolhe o modo do cadeado e vê os certificados |
| **Security** | Firewall, robôs e eventos bloqueados |
| **Speed** | Testes e otimizações |
| **Caching** | Limpa o cache e cria Cache Rules |
| **Rules** | Redirecionamentos, cabeçalhos e o resto das regras |
| **Network** | HTTP/3, WebSockets, tamanho de envio |
| **Analytics & Logs** | Visitas, bots e erros |

O menu ganha e perde itens com o tempo e com o plano. Esta lista segue a documentação de dezembro de 2026.

## Três atalhos

- **A busca.** Digite o nome do que procura, como "purge", e vá direto à tela.
- **O idioma.** Em **My Profile**, há a opção de português. Este guia mantém os nomes em inglês, porque é assim que eles aparecem na documentação e nas respostas da internet.
- **O endereço da página.** Ele traz o identificador da conta e do domínio, os mesmos que a [API](/conceitos/api-da-cloudflare) pede.

## Os botões de emergência

| Botão | O que faz | Quando usar |
| --- | --- | --- |
| **Development Mode** | Para de entregar cópias por três horas | Mudei a página e vejo a antiga |
| **Under Attack** | Mostra uma verificação a cada visitante | Ataque acontecendo agora |
| **Pause Cloudflare on Site** | Tira a Cloudflare da frente, em até cinco minutos | Quero saber se o problema é dela |

A pausa fica em **Overview**, dentro de **Advanced Actions**. Lembre do preço: durante a pausa, somem o firewall, as regras e **o cadeado dela**. Se a sua origem não tem certificado próprio, os visitantes veem um alerta.

## Clique ou código?

O painel é ótimo para aprender e para emergências. Quando houver dez domínios, os cliques viram erro. Aí entram a [API](/conceitos/api-da-cloudflare) e o [Terraform](/conceitos/terraform-com-cloudflare), que guardam a configuração em arquivo.

> [!sim] Leia o nome no topo antes de salvar
>
> Com três domínios abertos em três abas, a regra certa vai parar no site errado.

> [!nao] Desligar o proxy inteiro por causa de uma página
>
> Comece pelo mais leve: Development Mode, depois a nuvem cinza em um registro, e só então a pausa geral.

> [!atencao] Seis meses depois, ninguém lembra
>
> Quase todo campo de regra e registro de DNS aceita um nome ou comentário. Escreva o motivo: "redireciona a campanha de natal, apagar em janeiro".
