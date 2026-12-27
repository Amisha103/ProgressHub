package com.progresshub.calender;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.progresshub.task.DailyTaskStatus;
import com.progresshub.task.ScheduledTask;
import com.progresshub.task.ScheduledTaskRepository;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.progresshub.calendar.GoogleCalendarConnectionRepository;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class GoogleCalendarSyncService {

    private static final String EVENTS =
            "https://www.googleapis.com/calendar/v3/calendars/primary/events";
    private static final String ZONE = "Asia/Kolkata";

    @Value("${google.client-id}")
    private String clientId;

    @Value("${google.client-secret}")
    private String clientSecret;

    private final HttpClient http = HttpClient.newHttpClient();
    private final ObjectMapper json = new ObjectMapper();
    private final com.progresshub.calendar.GoogleCalendarConnectionRepository connections;
    private final com.progresshub.calendar.CalendarTokenEncryptionService encryption;
    private final ScheduledTaskRepository tasks;
    private final UserRepository users;

    public GoogleCalendarSyncService(GoogleCalendarConnectionRepository connections,
                                     com.progresshub.calendar.CalendarTokenEncryptionService encryption,
                                     ScheduledTaskRepository tasks,
                                     UserRepository users) {
        this.connections = connections;
        this.encryption = encryption;
        this.tasks = tasks;
        this.users = users;
    }

    public int sync(String email) {
        User user = users.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        com.progresshub.calendar.GoogleCalendarConnection connection = connections.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Connect Google Calendar first."));

        String token = accessToken(
                encryption.decrypt(connection.getEncryptedRefreshToken()));

        // Upcoming unfinished schedules (not habits)
        List<ScheduledTask> upcoming = tasks
                .findAllByUserIdAndScheduledDateGreaterThanEqualOrderByScheduledDateAscSortOrderAscIdAsc(
                        user.getId(), LocalDate.now(ZoneId.of(ZONE)))
                .stream()
                .filter(t -> t.getHabitId() == null
                        && t.getStatus() != DailyTaskStatus.COMPLETED
                        && t.getStatus() != DailyTaskStatus.CANCELLED)
                .limit(100)
                .toList();

        upcoming.forEach(task -> save(token, task));
        return upcoming.size();
    }

    private void save(String token, ScheduledTask task) {
        // A fixed id per task means syncing again updates instead of duplicating
        String id = "ph" + task.getId().toString().replace("-", "");

        Map<String, String> start;
        Map<String, String> end;
        if (task.getStartTime() == null) {
            start = Map.of("date", task.getScheduledDate().toString());
            end = Map.of("date", task.getScheduledDate().plusDays(1).toString());
        } else {
            LocalDateTime from = task.getScheduledDate().atTime(task.getStartTime());
            int minutes = task.getDurationMinutes() == null
                    ? 60 : task.getDurationMinutes().intValue();
            DateTimeFormatter format = DateTimeFormatter.ISO_LOCAL_DATE_TIME;
            start = Map.of("dateTime", from.format(format), "timeZone", ZONE);
            end = Map.of("dateTime", from.plusMinutes(minutes).format(format),
                    "timeZone", ZONE);
        }

        try {
            String body = json.writeValueAsString(Map.of(
                    "id", id,
                    "status", "confirmed",
                    "summary", task.getTitle(),
                    "description", task.getNotes() == null ? "" : task.getNotes(),
                    "start", start,
                    "end", end));

            int status = send("POST", EVENTS, token, body);
            if (status == 409) {
                status = send("PUT", EVENTS + "/" + id, token, body);
            }
            if (status >= 300) {
                throw new IllegalArgumentException(
                        "Google Calendar rejected the request (" + status + ").");
            }
        } catch (IOException e) {
            throw new IllegalStateException("Could not reach Google Calendar", e);
        }
    }

    private int send(String method, String url, String token, String body)
            throws IOException {
        return call(HttpRequest.newBuilder(URI.create(url))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .method(method, HttpRequest.BodyPublishers.ofString(body))
                .build()).statusCode();
    }

    private String accessToken(String refreshToken) {
        String form = "grant_type=refresh_token"
                + "&client_id=" + URLEncoder.encode(clientId, StandardCharsets.UTF_8)
                + "&client_secret=" + URLEncoder.encode(clientSecret, StandardCharsets.UTF_8)
                + "&refresh_token=" + URLEncoder.encode(refreshToken, StandardCharsets.UTF_8);
        try {
            HttpResponse<String> response = call(HttpRequest
                    .newBuilder(URI.create("https://oauth2.googleapis.com/token"))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(form))
                    .build());
            if (response.statusCode() != 200) {
                throw new IllegalArgumentException(
                        "Google access expired. Please reconnect your calendar.");
            }
            return json.readTree(response.body()).get("access_token").asText();
        } catch (IOException e) {
            throw new IllegalStateException("Could not reach Google", e);
        }
    }

    private HttpResponse<String> call(HttpRequest request) throws IOException {
        try {
            return http.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IOException(e);
        }
    }
}
