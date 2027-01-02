package com.progresshub.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private record Rule(int limit, long windowMs) {}
    private record Window(long start, int count) {}

    private static final Map<String, Rule> RULES = Map.of(
            "/api/auth/login", new Rule(10, 60_000),
            "/api/auth/register", new Rule(5, 600_000),
            "/api/auth/google", new Rule(10, 60_000),
            "/api/steppie/chat", new Rule(15, 60_000),
            "/api/steppie/roadmaps/generate", new Rule(5, 600_000));

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        Rule rule = RULES.get(path);

        if (rule == null || !"POST".equals(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        if (request.getContentLengthLong() > 500_000) {
            reject(response, 413, "That request is too large.");
            return;
        }

        long now = System.currentTimeMillis();
        if (windows.size() > 10_000) {
            windows.values().removeIf(w -> now - w.start() > 600_000);
        }

        Window window = windows.compute(path + "|" + caller(request, path),
                (key, old) -> old == null || now - old.start() > rule.windowMs()
                        ? new Window(now, 1)
                        : new Window(old.start(), old.count() + 1));

        if (window.count() > rule.limit()) {
            reject(response, 429, "Too many requests. Please wait a few minutes.");
            return;
        }

        chain.doFilter(request, response);
    }

    // Steppie is limited per user, login and register per IP address
    private String caller(HttpServletRequest request, String path) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (path.startsWith("/api/steppie") && auth != null) {
            return auth.getName();
        }
        String forwarded = request.getHeader("X-Forwarded-For");
        return forwarded != null
                ? forwarded.split(",")[0].trim()
                : request.getRemoteAddr();
    }

    private void reject(HttpServletResponse response, int status, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write(
                "{\"status\":" + status + ",\"message\":\"" + message + "\"}");
    }
}