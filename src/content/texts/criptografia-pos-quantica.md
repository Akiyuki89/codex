> [!definicao]
>
> **Criptografia pós-quântica** é a que resiste também a um **computador quântico** grande. Ela roda em computadores **comuns**. Só as contas são outras, escolhidas porque ninguém conhece um atalho quântico para elas.

> [!analogia] A cápsula do tempo roubada
>
> A turma enterra uma **cápsula do tempo** com segredos, em uma caixa que **ninguém consegue abrir hoje**. Alguém a desenterra e leva para casa. Não abre. Põe na estante e **espera**, porque um dia vão inventar a ferramenta. Se o segredo era o recheio do bolo de sexta, tanto faz. Se era algo para **trinta anos**, a caixa precisava ser melhor **já no dia do enterro**.

```animacao
capsula-do-tempo-cy
```

## O que muda e o que fica

| Peça | Com um computador quântico grande | O que fazer |
| --- | --- | --- |
| RSA, Diffie-Hellman, curvas | **Quebram** | Trocar |
| AES-256 | Continua forte | Nada |
| SHA-256, HMAC | Continuam fortes | Nada |
| Argon2id | Continua dependendo da senha | Nada |

O problema está na **chave pública**. É ela que combina as chaves e assina.

Ninguém sabe quando essa máquina vai existir, nem se vai. Desconfie de quem tem uma data certa.

## Guardar agora, abrir depois

Em inglês, *harvest now, decrypt later*. Por isso, a **troca de chaves** tem mais pressa do que a assinatura: uma conversa gravada hoje pode ser aberta depois. Já uma assinatura falsa precisa ser feita **na hora** em que alguém a confere.

Faça a conta: **quantos anos** o segredo precisa durar, **mais** quantos anos a sua troca vai levar. Se a soma passa do dia em que a máquina pode existir, já está atrasado.

| Dado | Precisa durar | Pressa |
| --- | --- | --- |
| Senha de sessão | Horas | Nenhuma |
| Prova de sexta | Dias | Nenhuma |
| Ficha de saúde de uma criança | A vida toda | **Alta** |

## Os novos nomes

| Padrão | Nome | Serve para |
| --- | --- | --- |
| [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) | **ML-KEM** | Combinar chaves |
| [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) | **ML-DSA** | Assinar |
| [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final) | **SLH-DSA** | Assinar, com base só em hash |

O OpenSSL 3.5 já traz os três. Geramos uma chave, fechamos um segredo e abrimos:

```bash
openssl genpkey -algorithm ML-KEM-768 -out kem.key; openssl pkey -in kem.key -pubout -out kem.pub
openssl pkeyutl -encap -pubin -inkey kem.pub -out pacote.bin -secret segredo-a.bin
openssl pkeyutl -decap -inkey kem.key -in pacote.bin -secret segredo-b.bin
```

Os dois arquivos de segredo saíram **iguais**, com 32 bytes.

## O preço é o tamanho

| | Chave pública | Assinatura ou pacote |
| --- | --- | --- |
| Ed25519 | 44 bytes | 64 bytes |
| **ML-DSA-65** | 1.974 bytes | 3.309 bytes |
| **SLH-DSA-SHA2-128s** | 50 bytes | 7.856 bytes |
| **ML-KEM-768** | 1.206 bytes | 1.088 bytes |

A assinatura cresceu cerca de cinquenta vezes. Em uma página da web, quase não se nota. Em um cartão, um sensor ou uma coluna do banco com limite de 255 letras, quebra.

## Você talvez já use

No [aperto de mãos](/conceitos/aperto-de-maos-do-tls-1-3) deste módulo, os dois lados escolheram `X25519MLKEM768` sem ninguém pedir. É uma troca **híbrida**: a curva conhecida **e** o método novo. Para abrir, seria preciso quebrar os dois. É a escolha prudente enquanto o novo envelhece.

## As datas

O NIST publicou em outubro de 2026 a versão final do [IR 8547](https://csrc.nist.gov/pubs/ir/8547/final), com o plano de transição. Nos padrões dele, RSA, Diffie-Hellman e curvas ficam **desaconselhados depois de 2030** e **proibidos depois de 2035**. A regra vale para quem segue o NIST, e costuma puxar o resto do mundo.

## O que fazer este ano

**Sem pânico, com lista**

```fluxo
Liste onde há RSA, curvas e certificados
Marque o que protege segredos de longa duração
Atualize TLS e bibliotecas
Ligue a troca híbrida onde já existe
Pergunte aos fornecedores pela data deles
Teste tamanhos: banco, rede, aparelhos
```

- [ ] O inventário diz **qual** algoritmo, **onde** e **quem** cuida
- [ ] Trocar de algoritmo é configuração, e não reescrita
- [ ] Contratos novos perguntam sobre pós-quântica

> [!nao] Comprar “segurança quântica” em caixa
>
> O que você precisa são os padrões publicados, dentro de bibliotecas conhecidas. Desconfie de algoritmo próprio, “inquebrável”, e de quem mistura isso com distribuição quântica de chaves, que é outra coisa e pede equipamento especial.

> [!atencao] Novo também pode ter defeito
>
> Candidatos que chegaram às fases finais do concurso do NIST foram quebrados em computadores comuns. É por isso que se usa o modo **híbrido**, e que poder **trocar** de algoritmo com facilidade vale mais do que acertar o nome hoje.
