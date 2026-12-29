> [!definicao]
>
> No padrão de versões **maior.menor.correção**, só a **maior** pode quebrar o que você escreveu. Atualizar um framework é cuidar dos três tipos: correções quase sozinhas, menores com testes, maiores com um roteiro.

> [!analogia] A revisão do carro
>
> Óleo a cada dez mil quilômetros, uma hora na oficina. Quem pula cinco revisões não economizou cinco horas: ganhou **um motor aberto** e uma semana a pé. E o mecânico nem sabe por qual peça começar, porque todas estão ruins ao mesmo tempo.

```animacao
revisao-do-carro-php
```

## Quem está atrasado

Um projeto parado desde o começo de 2025:

```bash
composer outdated --direct
```

```text saída
laravel/framework    v12.0.0   v13.49.0  versão maior
laravel/sanctum      v4.0.8    v4.5.0    compatível
monolog/monolog      3.0.0     3.14.0    compatível
```

- **compatível**: a restrição do projeto e a regra de versões dizem que não deve quebrar.
- **versão maior**: pede o guia de atualização.

No terminal, o Composer mostra o mesmo em cores: vermelho para o primeiro caso, porque é o mais fácil e não há desculpa, e amarelo para o segundo.

E as falhas conhecidas, que passam na frente de tudo:

```bash
composer audit
```

## Quem segura a atualização

```bash
composer why-not laravel/framework 13.0
```

```text saída
laravel/sanctum v4.0.8 requires illuminate/console (^11.0|^12.0) 
laravel/sanctum v4.0.8 requires illuminate/contracts (^11.0|^12.0) 
laravel/sanctum v4.0.8 requires illuminate/database (^11.0|^12.0) 
laravel/sanctum v4.0.8 requires illuminate/support (^11.0|^12.0) 
laravel/framework v13.0.0 requires brick/math (^0.14.2 || ^0.15 || ^0.16 || ^0.17) 
```

Cada linha é um motivo: “este pacote exige aquele, em outra versão”. Eles precisam subir junto ou antes.

## Laravel

Uma versão maior por ano, no primeiro trimestre. Cada uma recebe correções por 18 meses e segurança por 2 anos.

1. Abra o **guia de atualização** oficial da versão. Ele marca o impacto de cada mudança: alto, médio, baixo.
2. Atualize tudo o que for possível **sem** mudar a versão maior. Teste e publique.
3. Mude as versões no `composer.json`, do framework e dos pacotes da casa, como Sanctum e Horizon.
4. `composer update -W`, e resolva os conflitos.
5. Siga o guia, item por item, com um commit para cada.
6. Compare a pasta `config` com a de um projeto novo. Opções novas não aparecem sozinhas.

Não pule versões: de 11 para 13, passe pela 12. Existe o **Laravel Shift**, um serviço pago que abre um pedido de revisão com as mudanças prontas.

## Symfony

Uma versão menor a cada seis meses, em maio e novembro, e uma maior a cada dois anos. A regra que torna isso tranquilo: a versão **X.4** e a **(X+1).0** saem juntas e fazem o mesmo. A diferença é que a segunda removeu tudo o que era *deprecated*.

Então o caminho é:

1. Suba até a última menor da sua linha, por exemplo a 7.4.
2. **Zere os avisos** de *deprecated*, que aparecem na barra de depuração e no fim dos testes.
3. Mude para a 8.0. Se não há avisos seus, não há surpresa.

| Linha | Tipo | Segurança até |
| --- | --- | --- |
| 7.4 | LTS, suporte longo | novembro de 2029 |
| 8.2 | comum | julho de 2027 |
| 8.4 | próxima LTS | sai em novembro de 2027 |

Quem quer mexer pouco vai de LTS em LTS. As versões comuns são boas para quem atualiza a cada seis meses sem falta.

## O que costuma prender

- [ ] Um pacote abandonado, usado em um canto do sistema.
- [ ] Código que altera o próprio framework, ou copia uma classe dele.
- [ ] Regra de negócio misturada ao framework. Com [arquitetura limpa](/conceitos/separar-regras-de-detalhes-em-php), a atualização toca só as bordas.
- [ ] Nenhum teste nas telas principais.

## A rotina que evita a crise

Uma ferramenta como **Dependabot** ou **Renovate** abre pedidos de revisão com atualizações pequenas. Com bons testes, os de correção podem ser aceitos quase no automático. Os maiores ficam com uma pessoa e uma data.

> [!nao] Um só assunto por vez
>
> Não aproveite a atualização para reorganizar pastas e trocar a biblioteca de pagamento. Se algo quebrar, são três suspeitos. Atualize, publique, espere uma semana, e aí melhore.

> [!atencao] O que fica
>
> Correções toda semana, maiores todo ano, com o guia e um commit por passo. No Symfony, zere os avisos na X.4. No Laravel, siga o guia sem pular versão.
