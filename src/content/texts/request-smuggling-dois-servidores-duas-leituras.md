> [!definicao]
>
> Em **HTTP/1.1**, vários pedidos passam em fila pela mesma conexão. No **request smuggling**, dois servidores em sequência discordam sobre **onde um pedido termina**. A sobra é lida como o começo do seguinte, que pode ser de outra pessoa.

> [!analogia] Os vagões e os dois chefes de estação
>
> O trem chega com vagões engatados. O primeiro chefe conta pelos **engates**. O segundo confia no **número pintado** na lateral. Quase sempre os dois concordam. No dia em que não concordam, um vagão fica na linha, e vai embora grudado no trem do próximo.

```animacao
vagoes-e-dois-chefes
```

## As duas marcas de fim

O HTTP/1.1 tem duas maneiras de dizer o tamanho do corpo:

- `Content-Length`: “são 20 bytes”;
- `Transfer-Encoding: chunked`: “vou mandar em pedaços; o de tamanho zero é o último”.

E se vierem **as duas**? A [RFC 9112](https://www.rfc-editor.org/rfc/rfc9112#section-6.3) diz que a segunda vale, e que isso pode ser tentativa de ataque. Durante anos, alguns servidores usaram uma, e outros, a outra. Também discordaram sobre espaços, quebras de linha estranhas e números repetidos.

Sozinho, cada servidor funciona. **O defeito mora no par.**

## O que se perde

- uma regra do proxy é contornada: ele viu um pedido, o servidor viu dois;
- o pedido de outra pessoa sai grudado em uma sobra;
- uma resposta errada entra no [cache](/conceitos/cache-e-cabecalhos-envenenar-e-proteger).

Em outubro de 2025, a Microsoft corrigiu o **CVE-2025-55315**, no servidor Kestrel do ASP.NET Core. A causa: a leitura das quebras de linha dentro de uma extensão dos pedaços. Um detalhe que cabe em uma linha de código.

## O conserto: dúvida é recusa

Um proxy não deve adivinhar. Uma triagem curta, em que qualquer ambiguidade para o pedido:

```py triagem.py
def triagem(cabecalhos):
    """cabecalhos: lista de (nome, valor), como chegaram"""
    for n, _ in cabecalhos:
        if n != n.strip() or not n.isascii():
            return "400: nome de cabeçalho malformado"
    tam = [v.strip() for n, v in cabecalhos if n.lower() == "content-length"]
    ped = [v.strip().lower() for n, v in cabecalhos if n.lower() == "transfer-encoding"]
    if tam and ped:
        return "400: duas marcas de fim"
    if len(tam) > 1:
        return "400: tamanho repetido"
    if tam and not (tam[0].isascii() and tam[0].isdigit()):
        return "400: tamanho não é número"
    if ped and ped != ["chunked"]:
        return "400: codificação desconhecida"
    return "segue"

CASOS = [[("Content-Length", "20")], [("Transfer-Encoding", "chunked")], [("Content-Length", "20"), ("Transfer-Encoding", "chunked")],
         [("Content-Length", "20"), ("Content-Length", "21")], [("Content-Length", "+20")], [("Transfer-Encoding", "pedacos")]]
for c in CASOS:
    print(f"{triagem(c):<30} {'; '.join(f'{n}: {v}' for n, v in c)}")
```

O resultado:

```text saída
segue                          Content-Length: 20
segue                          Transfer-Encoding: chunked
400: duas marcas de fim        Content-Length: 20; Transfer-Encoding: chunked
400: tamanho repetido          Content-Length: 20; Content-Length: 21
400: tamanho não é número      Content-Length: +20
400: codificação desconhecida  Transfer-Encoding: pedacos
```

Servidores modernos já fazem isso. Dá para conferir o **seu**, sozinho, em `127.0.0.1`. Um Nginx de laboratório recebeu um pedido normal e um com as duas marcas:

```text saída
normal:       HTTP/1.1 200 OK
duas marcas:  HTTP/1.1 400 Bad Request
registro:     client sent "Content-Length" and "Transfer-Encoding" headers at the same time while reading client request headers
```

O registro vale tanto quanto a recusa. Essa frase, em produção, é um alerta.

## Tirar a dúvida de vez

O **HTTP/2** e o **HTTP/3** marcam o tamanho de cada parte no próprio protocolo. Não há duas opiniões. Só que muitas empresas usam HTTP/2 do navegador ao proxy e **voltam** ao 1.1 do proxy ao servidor. A dúvida renasce no trecho de dentro.

O Nginx fala HTTP/2 com o servidor de trás desde a versão 1.29.4, de dezembro de 2025, com `proxy_http_version 2`. HAProxy e Envoy fazem isso há mais tempo.

- [ ] Proxy e servidor de aplicação **atualizados**. É o conserto principal.
- [ ] Modo estrito ligado onde existir opção de “tolerância”.
- [ ] HTTP/2 até o fim, quando os dois lados suportarem.
- [ ] Menos intermediários: cada salto é mais um leitor.
- [ ] Nenhum programa caseiro lendo HTTP cru.

Desligar o reaproveitamento de conexões com o servidor de trás também reduz o risco, e custa desempenho. Serve como medida de emergência.

## Perceber

- 400 com motivo de cabeçalho ambíguo;
- respostas trocadas: “apareceu a página de outra pessoa”. Vá primeiro ao cache, e depois aqui;
- método estranho no registro do servidor de **trás**, como uma palavra colada antes de `GET`;
- número de pedidos diferente entre o proxy e a aplicação, no mesmo minuto.

O último é uma ótima métrica: dois contadores que deveriam andar juntos.

## Testar com cuidado

Este teste **afeta terceiros** por natureza: a sobra cai no pedido de quem vier depois. Nunca em produção sem um plano, e só com autorização que cite a técnica. Para estudar, use os [laboratórios da Web Security Academy](https://portswigger.net/web-security/request-smuggling).

> [!nao] Um servidor só
>
> O laboratório confere a recusa de um Nginx 1.24. Não montei o par vulnerável, e o artigo não mostra como construir a sobra.

> [!atencao] Pergunte a versão
>
> “Qual é a versão do proxy e a do servidor de aplicação, e quando foram atualizadas?” Se ninguém souber responder na hora, a tarefa da semana está definida.

## Fontes

- [RFC 9112: tamanho do corpo](https://www.rfc-editor.org/rfc/rfc9112#section-6)
- [Microsoft: CVE-2025-55315](https://www.microsoft.com/en-us/msrc/blog/2025/10/understanding-cve-2025-55315)
- [PortSwigger: HTTP/1.1 must die](https://portswigger.net/research/http1-must-die)
