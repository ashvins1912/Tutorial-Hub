import java.io.*;
import java.util.*;

public class Optimal {
    static String encode(List<String> strs) {
        StringBuilder sb = new StringBuilder();
        for (String s : strs) sb.append(s.length()).append('#').append(s);
        return sb.toString();
    }

    static List<String> decode(String text) {
        List<String> out = new ArrayList<>();
        int i = 0;
        while (i < text.length()) {
            int length = 0;
            while (text.charAt(i) != '#') {
                length = length * 10 + (text.charAt(i) - '0');
                i++;
            }
            i++;
            out.add(text.substring(i, i + length));
            i += length;
        }
        return out;
    }

    static String solve(String[] strs) {
        List<String> back = decode(encode(Arrays.asList(strs)));
        return String.join("|", back);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String field = line.split(";", -1)[0];
            String[] strs = field.isEmpty() ? new String[0] : field.split("\\|", -1);
            out.append(solve(strs)).append('\n');
        }
        System.out.print(out);
    }
}
