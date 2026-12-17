import java.io.*;
import java.math.BigInteger;
import java.util.regex.*;

public class Brute {
    static int solve(String s) {
        Matcher m = Pattern.compile("^ *([+-]?[0-9]+)").matcher(s);
        if (!m.find()) return 0;
        BigInteger value = new BigInteger(m.group(1));
        BigInteger min = BigInteger.valueOf(Integer.MIN_VALUE), max = BigInteger.valueOf(Integer.MAX_VALUE);
        if (value.compareTo(min) < 0) return Integer.MIN_VALUE;
        if (value.compareTo(max) > 0) return Integer.MAX_VALUE;
        return value.intValue();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
