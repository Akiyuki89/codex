> [!definicao]
>
> Um **servidor web invadido** é aquele em que outra pessoa conseguiu **escrever** ou **executar** algo. Às vezes se vê, como uma página trocada. Mais comum é não se ver: um arquivo a mais, escondido entre centenas, esperando ser chamado.

> [!analogia] O objeto a mais na prateleira
>
> Na loja de brinquedos, alguém deixou um pacote que não é da loja. Procurar olhando cada prateleira leva a noite. A gerente pega a **lista do estoque** e confere: tudo o que está na prateleira e **não** está na lista vai para uma caixa. Em meia hora, achou três. O cliente que reclamou só tinha visto um.

```animacao
objeto-a-mais-na-prateleira
```

## Como se descobre

- Um cliente vê uma página estranha, ou o buscador avisa que o site é perigoso.
- O alerta de [integridade](/conceitos/integridade-de-arquivos-com-python) mostra arquivo novo.
- O servidor passa a conversar com endereços que não conhece.
- A conta de nuvem sobe, com o processador a 100%.

## Conter

1. Ponha no lugar uma **página de manutenção** servida por **outra** máquina.
2. Isole o servidor, ligado.
3. Copie disco e registros. Se os registros são só locais, copie **antes de tudo**.
4. **Não apague** o arquivo estranho.

## O que está a mais?

Se o site nasce de um repositório, a pergunta tem resposta exata:

```bash
git status --short --ignored
```

```text saída
 M menu.js
?? imagens/miniatura-cache.php
!! envios/trabalho-7a.pdf
!! envios/trabalho-7b.php
```

- `M`: o `menu.js` foi **alterado**. Todo visitante baixa esse arquivo.
- `??`: um arquivo **novo**, na pasta de imagens. Imagem não termina em `.php`.
- `!!`: a pasta de envios é ignorada pelo Git, porque recebe trabalhos de alunos. Um deles é um **programa**.

Achar um arquivo e parar é o erro clássico. Aqui eram três.

Não há repositório? Compare com o pacote original da mesma versão, ou com um backup de data segura.

## Por onde entrou

O log de acesso conta. Quem pediu os arquivos estranhos, em ordem?

```bash
grep -E 'trabalho-7b|miniatura-cache' acesso.log
```

```text saída
02:53:55 203.0.113.80 GET /envios/trabalho-7b.php 200
02:58:02 203.0.113.80 POST /envios/trabalho-7b.php 200
03:01:47 203.0.113.80 POST /envios/trabalho-7b.php 200
03:05:12 203.0.113.80 GET /imagens/miniatura-cache.php 200
14:20:33 198.51.100.23 POST /imagens/miniatura-cache.php 200
```

Dois endereços diferentes. O primeiro pedido é de `203.0.113.80`. O que **esse** endereço fez antes?

```text saída
02:51:10 GET /envios/ 403
02:53:41 POST /enviar-trabalho 201
02:53:55 GET /envios/trabalho-7b.php 200
```

Ele olhou a pasta, usou o formulário **enviar trabalho** e, catorze segundos depois, chamou o que tinha enviado. A entrada foi essa: o portal aceitou um **programa** no lugar de um documento, guardou na pasta pública, e o servidor o executou.

## A causa e o conserto

Eram três falhas em fila. Qualquer uma corrigida teria bastado:

| Falha | Conserto |
| --- | --- |
| aceitava qualquer tipo de arquivo | lista de tipos permitidos, conferidos pelo conteúdo |
| usava o nome dado pela pessoa | nome sorteado pelo servidor |
| a pasta de envios **executava** programas | guardar fora da pasta pública, ou desligar a execução nela |

A terceira, no Nginx:

```nginx
location /envios/ {
    default_type application/octet-stream;
    types { }
    add_header Content-Disposition attachment always;
    add_header X-Content-Type-Options nosniff always;
}
```

Assim, tudo o que sai dali é **baixado**, e nada é executado.

## O que mais tocaram?

Quem executou um programa naquele servidor pôde ler o que **o site** lê. Então:

- [ ] Senha do banco de dados: troque
- [ ] Chaves de API e de e-mail no arquivo de configuração: troque
- [ ] Banco: procure exportações e contas novas
- [ ] Outros sites na mesma máquina: confira todos
- [ ] O `menu.js` alterado: o que ele fazia no navegador dos **visitantes**? Pode ter capturado senhas digitadas

O último item transforma o caso em um incidente com dados pessoais.

## Voltar

Máquina **nova**, publicada a partir do repositório, com a correção. O conteúdo enviado por usuários volta depois de filtrado. O sistema de arquivos do site fica **só de leitura**, menos na pasta de envios.

Depois, um alerta que toque para qualquer arquivo novo fora de uma publicação.

> [!nao] Apagar e seguir em frente
>
> Tirar o arquivo e manter o servidor deixa os outros dois no lugar. Em uma semana, a página volta a mudar.

> [!atencao] Peça a revisão do buscador
>
> Se o Google marcou o site como perigoso, o Search Console mostra as páginas e tem um botão para pedir nova análise depois da limpeza.
