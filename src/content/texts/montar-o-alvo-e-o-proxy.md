> [!definicao]
>
> O **laboratório web** tem três peças: um **alvo** feito para ser testado, um **proxy** que mostra cada pedido, e uma **cerca** que impede os dois de sair da sua máquina.

> [!analogia] O barquinho na banheira
>
> Antes da lagoa, o barco de papelão vai para a banheira. Se afundar, afunda ali. Dá para ver por baixo, mexer na água, tentar de novo. E a porta do banheiro fica fechada, para o irmão menor não achar que é brinquedo.

```animacao
barquinho-na-banheira
```

## O alvo

| Opção | Onde roda | Risco local |
| --- | --- | --- |
| [Web Security Academy](https://portswigger.net/web-security) | no site deles | nenhum |
| OWASP Juice Shop | contêiner seu | precisa de cerca |
| a **sua** aplicação, em homologação | servidor de teste | combine com o time |

Comece pela primeira. Não há o que instalar, e cada laboratório traz explicação. Este módulo mostra a mesma coisa pelo lado de dentro: o código que falha, o que aparece no registro e o conserto.

## A cerca

Um alvo vulnerável aberto na rede vira problema de verdade em minutos. No Compose, duas linhas fazem a diferença:

```yaml compose.yaml
services:
  alvo:
    image: bkimminich/juice-shop
    ports:
      - "127.0.0.1:3000:3000"
    networks: [cerca]
    mem_limit: 512m
  copia_descuidada:
    image: bkimminich/juice-shop
    ports:
      - "3001:3000"
networks:
  cerca:
    driver: bridge
```

`"3001:3000"`, sem endereço, abre para **a rede inteira**, e o Docker faz isso passando por cima do firewall comum da máquina. Um conferente:

```py confere.py
import yaml

c = yaml.safe_load(open("compose.yaml"))
for nome, s in c["services"].items():
    for p in s.get("ports", []):
        partes = str(p).split(":")
        local = len(partes) == 3 and partes[0] == "127.0.0.1"
        print(f"{nome:<17} porta {partes[-2]}: {'só esta máquina' if local else 'ABERTA PARA A REDE'}")
```

O resultado:

```text saída
alvo              porta 3000: só esta máquina
copia_descuidada  porta 3001: ABERTA PARA A REDE
```

O arquivo diz a intenção. A prova é olhar **quem está escutando**, com o alvo ligado:

```bash
ss -lnt | awk 'NR==1 || /:300[01] /'
```

```text
State   Recv-Q  Send-Q  Local Address:Port
LISTEN  0       4096        127.0.0.1:3000
```

Se aparecer `0.0.0.0` ou `*`, pare e corrija antes de abrir o navegador. Para o teste final, tente abrir `http://ENDERECO-DA-SUA-MAQUINA:3000` pelo celular. **Não** pode funcionar.

Para cortar também a **saída**, use uma rede com `internal: true`. O contêiner fica sem internet, e a porta publicada deixa de funcionar em muitas versões. Nesse caso, ponha o navegador de teste em outro contêiner da mesma rede.

## O proxy

O [Burp ou o ZAP](/conceitos/burp-suite-e-owasp-zap) fica entre o navegador e o alvo:

- [ ] escutando em `127.0.0.1`, porta 8080;
- [ ] **navegador embutido** ou perfil separado, com o certificado dele só ali;
- [ ] **escopo** com um único endereço, o do alvo;
- [ ] varredura ativa desligada até você saber o que ela faz.

Sem escopo, a primeira página que carregar uma fonte ou um mapa manda a ferramenta para o servidor de outra empresa.

## O caderno

Cada sessão de estudo começa com quatro linhas:

```text
data       30/12/2026
alvo       Juice Shop em 127.0.0.1:3000
pergunta   a página de contato confia no que a tela manda?
parar      quando eu souber explicar em três frases
```

A terceira linha separa estudo de passeio.

## Desmontar

- [ ] `docker compose down` ao terminar. Alvo não dorme ligado.
- [ ] Perfil do navegador apagado de vez em quando.
- [ ] Imagem atualizada só quando for usar.
- [ ] Nada do laboratório reaproveitado em sistema de verdade, nem uma senha.

> [!nao] O que rodou
>
> O conferente leu o arquivo de exemplo. O alvo não foi ligado para este artigo, e a saída do `ss` é um modelo. O [artigo da Base](/conceitos/alvos-feitos-para-treinar) mostra um alvo real, com as provas de isolamento.

> [!atencao] O teste do celular
>
> É o mais convincente de todos. Desligue os dados móveis, entre no Wi-Fi de casa e tente abrir o alvo. A página não carregar é a melhor notícia do dia.

## Fontes

- [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/)
- [Docker: portas publicadas](https://docs.docker.com/engine/network/port-publishing/)
