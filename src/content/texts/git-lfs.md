> [!definicao]
>
> O **Git LFS** guarda arquivos grandes **fora do histórico**. No repositório fica só um ponteiro de texto.

O Git é ótimo com texto: guarda só as diferenças ao compactar. Com vídeo, PSD ou modelo 3D, cada versão nova pesa quase o arquivo inteiro. E quem clona baixa **todas**.

## Como usar

```bash
git lfs install              # uma vez por computador
git lfs track "*.psd"        # escolhe os tipos
git add .gitattributes       # a regra fica versionada
git add capa.psd
git commit -m "feat: adiciona a capa"
git lfs ls-files             # confere
```

O que vai para o Git é isto:

```text
version https://git-lfs.github.com/spec/v1
oid sha256:4d7a214614ab2935c943f9e0ff69d22eadbb8f32b1258daaa5e2ca24d17e2393
size 12345678
```

## Limites do GitHub

- **Acima de 50 MiB:** o envio passa com um aviso.
- **Acima de 100 MiB:** o Git comum é recusado. Só com LFS.
- **Cota:** o LFS tem limite de espaço e de tráfego por mês. O excedente é pago.

## “Já enviei o arquivo grande sem LFS”

Ele está no histórico, e ligar o LFS agora só vale para os próximos commits. Para converter os antigos:

```bash
git lfs migrate import --include="*.psd" --everything
```

> [!atencao] Isso reescreve o histórico
>
> Todos os hashes mudam. Combine com a equipe, porque cada pessoa vai precisar clonar de novo.

## Precisa mesmo estar no Git?

Vídeo do site, planilha exportada e build pronto costumam ficar melhor em um armazenamento de arquivos, como o S3, ou em uma [release](/conceitos/releases-no-github).
