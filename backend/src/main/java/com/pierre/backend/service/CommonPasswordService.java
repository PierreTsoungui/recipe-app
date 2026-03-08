package com.pierre.backend.service;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.HashSet;
import java.util.Set;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
@Service
public class CommonPasswordService {
    
    private final Set<String> commonPasswords=new HashSet<>();
    
    @PostConstruct
    public void loadPasswords(){
        InputStream inputStream=getClass().getResourceAsStream("/resources/security/common-passwords.txt");
        try(BufferedReader reader=new BufferedReader(new InputStreamReader(inputStream))){
            String line;
            while((line=reader.readLine())!=null){
                commonPasswords.add(line.trim().toLowerCase());
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to load common passwords",e);
        }
    }
    public boolean isCommonPassword(String password){
        if(password==null) return false;
        String lowerPassword=password.toLowerCase();
        for(String commonPassword:commonPasswords){
            if(lowerPassword.contains(commonPassword)){
                return true;
            }
        }
        return false;
    }
}