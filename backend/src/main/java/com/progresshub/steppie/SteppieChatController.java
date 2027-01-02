package com.progresshub.steppie;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/steppie")
public class SteppieChatController {

    private final SteppieAiService steppieAiService;

    public SteppieChatController(SteppieAiService steppieAiService) {
        this.steppieAiService = steppieAiService;
    }

    @PostMapping("/chat")
    public Map<String, String> chat(@RequestBody SteppieGoalRequest request) {
        request.validate();
        return Map.of("reply",
                steppieAiService.chat(request.getGoal(), request.getMessages()));
    }
}
