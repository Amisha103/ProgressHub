package com.progresshub.steppie;

import com.progresshub.roadmap.RoadmapStepData;

import java.util.List;

public interface SteppieAiService {

    List<RoadmapStepData> generateRoadmap(String goal, List<ChatMessage> messages,
                                          String excerpts);

    String chat(String goal, List<ChatMessage> messages);
}
