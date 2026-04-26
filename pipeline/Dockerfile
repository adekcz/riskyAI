FROM docker.io/pandoc/core:latest

USER root
RUN apk add --no-cache bash findutils

COPY convert.sh fixup.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/convert.sh /usr/local/bin/fixup.sh

WORKDIR /data

# pandoc/core sets ENTRYPOINT ["/usr/local/bin/pandoc"]; we need our own command
ENTRYPOINT []
CMD ["sh", "-c", "convert.sh /data/input /data/output && fixup.sh /data/output /data/content"]
