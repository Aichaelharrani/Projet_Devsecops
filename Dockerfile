# Dockerfile INITIAL (le durcissement est la tâche 4 de l'étudiante 2)
FROM maven:3.9-eclipse-temurin-21
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B clean package
EXPOSE 8080
CMD ["java", "-jar", "target/tasks.jar"]
