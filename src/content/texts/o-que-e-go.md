> [!definicao]
>
> **Go** é uma linguagem de programação **compilada**: um programa chamado compilador traduz o seu texto para um arquivo que a máquina executa direto. Ela foi criada no Google e aberta ao público em 2009.

> [!analogia] A oficina de poucas ferramentas
>
> Imagine uma oficina com **uma parede só** de ferramentas. São poucas, cada uma tem o seu lugar, e todo mundo sabe usar todas. Você não perde a manhã escolhendo entre doze martelos. Go é essa oficina. Nesta trilha, você vai pegar cada ferramenta na mão.

```animacao
parede-de-ferramentas-go
```

## Quatro ideias que explicam a linguagem

- **Poucas peças.** Go tem 25 palavras reservadas. Dá para guardar todas na cabeça.
- **Compila depressa.** Você salva, roda e vê o resultado em instantes.
- **Entrega um arquivo só.** O programa pronto leva dentro tudo de que precisa. Você copia para o servidor e executa.
- **Sabe dividir trabalho.** Uma [goroutine](/conceitos/goroutines) é um ajudante leve. Um programa pode ter milhares deles.

## Um gostinho

```go main.go
package main

import "fmt"

func main() {
	ferramentas := []string{"martelo", "chave", "serra"}
	for i, f := range ferramentas {
		fmt.Println(i+1, f)
	}
}
```

```text
1 martelo
2 chave
3 serra
```

Não se preocupe em entender cada linha agora. Repare em uma coisa: há poucos símbolos, e quase tudo se lê em voz alta.

## Onde Go aparece

| Tipo de programa | Exemplos feitos em Go |
| --- | --- |
| Infraestrutura | Docker, Kubernetes, Terraform |
| Observabilidade | Prometheus, Grafana (parte do servidor) |
| Ferramentas de terminal | GitHub CLI (`gh`), Hugo |
| Servidores | APIs, filas, sistemas que atendem muita gente ao mesmo tempo |

## Quando escolher

> [!sim] Combina com
>
> APIs e serviços de rede, ferramentas de linha de comando, robôs que processam filas, programas que precisam ser copiados para muitas máquinas.

> [!nao] Pense duas vezes
>
> Telas de celular, jogos e análise de dados com gráficos. Dá para fazer, mas outras linguagens têm muito mais peças prontas para isso.

## O que ela deixou de fora, de propósito

| Não tem | O que usa no lugar |
| --- | --- |
| Classes e herança | [Structs](/conceitos/structs-no-go) e [encaixe de peças](/conceitos/embedding-no-go) |
| Exceções com `try` e `catch` | [Erros como valores](/conceitos/o-tipo-error) |
| Vários tipos de laço | Um só: o [for](/conceitos/for-e-range-no-go) |

Quem chega de outra linguagem estranha no começo. A troca é esta: você digita um pouco mais, e o código de outra pessoa fica parecido com o seu.

## As versões

Sai uma versão grande a cada **seis meses**, em fevereiro e em agosto. Cada uma recebe correções até saírem duas mais novas. Esta trilha usa o **Go 1.27**, de agosto de 2026. Quando algo só existe em versões recentes, o texto avisa.

> [!atencao] Código antigo continua funcionando
>
> Os criadores fizeram uma promessa, chamada *Go 1 compatibility*: programa escrito para o Go 1 continua compilando nas versões seguintes. Um tutorial de anos atrás ainda roda. O que envelhece é o estilo, e o próprio Go traz um comando para [modernizar o código](/conceitos/go-vet-e-go-fix).
