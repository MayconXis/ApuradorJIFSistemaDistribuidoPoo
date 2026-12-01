FROM maven:3.9.9-eclipse-temurin-21 AS build
ARG MODULO
WORKDIR /src
COPY pom.xml .
COPY core/pom.xml core/
COPY cluster/pom.xml cluster/
COPY persistencia/pom.xml persistencia/
COPY dispatcher/pom.xml dispatcher/
COPY worker/pom.xml worker/
RUN mvn -B -ntp -q -pl ${MODULO} -am dependency:go-offline -DexcludeArtifactIds=core,cluster,persistencia || true
COPY . .
RUN mvn -B -ntp -q -pl ${MODULO} -am package -DskipTests \
 && cp ${MODULO}/target/${MODULO}-*-exec.jar /src/app.jar

FROM eclipse-temurin:21-jre
RUN useradd --system --uid 1001 apurador
USER apurador
WORKDIR /app
COPY --from=build /src/app.jar app.jar
EXPOSE 8080 8081
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
