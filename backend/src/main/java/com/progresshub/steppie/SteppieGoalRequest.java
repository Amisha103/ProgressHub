
package com.progresshub.steppie;

import java.util.List;

public class SteppieGoalRequest {

    private String goal;

    private List<ChatMessage> messages;

    public List<ChatMessage> getMessages() {
        return messages;
    }

    public void setMessages(List<ChatMessage> messages) {
        this.messages = messages;
    }

    private String material;

    public String getMaterial() {
        return material;
    }

    public void setMaterial(String material) {
        this.material = material;
    }

    public SteppieGoalRequest() {
    }

    public String getGoal() {
        return goal;
    }

    public void setGoal(String goal) {
        this.goal = goal;
    }
    public void validate() {
        boolean tooBig =
                (goal != null && goal.length() > 500)
                        || (material != null && material.length() > 60_000)
                        || (messages != null && (messages.size() > 100
                        || messages.stream().anyMatch(m -> m == null
                        || (m.text() != null && m.text().length() > 4000))));

        if (goal == null || goal.isBlank() || tooBig) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Your request is empty or too long.");
        }
    }
}
