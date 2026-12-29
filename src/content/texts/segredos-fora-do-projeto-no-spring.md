> [!definicao]
>
> Um **segredo** é um valor que dá acesso a algo: senha do banco, chave de uma API, certificado. Ele deve chegar ao programa **por fora**, na hora de abrir, sem nunca passar pelo repositório.

> [!analogia] A chave debaixo do tapete
>
> Todo ladrão olha embaixo do tapete. A senha no `application.yml` é isso: parece escondida e está no **primeiro** lugar em que se procura. E o repositório é pior que um tapete. É um tapete com **fotos de todos os dias**: se a chave esteve lá uma vez, a foto continua. Deixe a chave com o porteiro, que entrega só para quem mora ali e anota quem pegou.

```animacao
chave-debaixo-do-tapete-java
```

## No arquivo, só o nome

```yaml src/main/resources/application.yml
cantina:
  pagamento:
    chave: ${CHAVE_PAGAMENTO}
```

Isso diz “pegue da variável `CHAVE_PAGAMENTO`”. Pode ir para o repositório sem medo.

```java src/main/java/cantina/Pagamento.java
package cantina;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class Pagamento {
    Pagamento(@Value("${cantina.pagamento.chave}") String chave) {
        System.out.println("> recebi uma chave com " + chave.length() + " letras");
    }
}
```

Mostramos o **tamanho**, e jamais o valor.

```text saída
> recebi uma chave com 16 letras
```

E sem a variável:

```text saída
Could not resolve placeholder 'CHAVE_PAGAMENTO'
```

Não abriu. É o certo. **Não** ponha um valor padrão do tipo `${CHAVE_PAGAMENTO:123456}`: em produção, o esquecimento viraria uma senha 123456.

## Um degrau acima: arquivo montado

Variáveis de ambiente aparecem em telas de administração e em relatórios de erro. Docker e Kubernetes sabem entregar segredos como **arquivos**, que só o programa lê. O Spring entende uma pasta assim, com o nome do arquivo sendo o nome da propriedade:

```bash
/run/secrets/cantina.pagamento.chave
```

```yaml
spring:
  config:
    import: "optional:configtree:/run/secrets/"
```

```text saída
> recebi uma chave com 24 letras
```

Ele leu a do arquivo, que é maior do que a palavra `curta` da variável.

## O último degrau: um cofre

| | Variável | Arquivo montado | Cofre |
| --- | --- | --- | --- |
| Trocar a senha | Reiniciar tudo | Trocar o arquivo e reiniciar | Automático |
| Saber quem leu | Não | Não | **Sim** |
| Senha que expira sozinha | Não | Não | Sim |
| Trabalho para montar | Nenhum | Pouco | Mais |

Os cofres mais usados são o HashiCorp Vault e os das nuvens: AWS Secrets Manager, Azure Key Vault, Google Secret Manager. O Spring tem integração com todos.

## Na sua máquina

Use valores **de mentira**, que só abrem o banco do seu computador. Se precisar de um arquivo local, ponha o nome dele no `.gitignore` **antes** de criá-lo.

## Se vazou

1. **Troque a senha.** Agora, antes de qualquer outra coisa
2. Veja nos registros se alguém a usou
3. Só depois pense em limpar o histórico

Apagar o commit não resolve. Robôs copiam repositórios públicos em **segundos**. A senha que apareceu uma vez está queimada.

- [ ] O repositório não tem nenhum valor real
- [ ] Uma ferramenta procura segredos antes de cada commit
- [ ] Desenvolvimento e produção têm senhas diferentes
- [ ] Sei trocar cada senha em menos de uma hora

> [!nao] O Actuator mostra a configuração
>
> O endereço `/actuator/env` lista propriedades. Por padrão, o Boot esconde os valores e não o deixa aberto. Não mude isso em produção.

> [!atencao] Imprimir a configuração no log
>
> Um `System.out.println(config)` de um record com a senha manda o segredo para o servidor de logs, onde muita gente lê. Sobrescreva o `toString` para escondê-la.
