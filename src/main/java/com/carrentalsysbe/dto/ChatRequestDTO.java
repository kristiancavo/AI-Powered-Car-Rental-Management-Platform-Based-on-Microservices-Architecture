package com.carrentalsysbe.dto;

import lombok.Data;
import java.util.List;

@Data
public class ChatRequestDTO {
    private List<ChatMessageDTO> messages;
}
