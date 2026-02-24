FROM eclipse-temurin:21-jdk-alpine

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN apk add --no-cache maven
RUN mvn dependency:go-offline
RUN mvn clean package -DskipTests

EXPOSE 8080

CMD ["java", "-jar", "target/fleetops-1.0.0.jar"]
