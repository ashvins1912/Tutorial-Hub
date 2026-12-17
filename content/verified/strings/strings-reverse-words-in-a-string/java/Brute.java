import java.io.*;
import java.util.*;

public class Brute {
    static String solve(String s) {
        List<String> words = new ArrayList<>();
        for (String w : s.split(" ", -1)) if (!w.isEmpty()) words.add(w);
        Collections.reverse(words);
        return String.join(" ", words);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
